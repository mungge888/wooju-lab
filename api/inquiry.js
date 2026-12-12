'use strict';

/**
 * 우주랩(WOOJU LAB) 문의 폼 → 텔레그램 알림
 * POST /api/inquiry   { industry, shop, phone, memo, plan }
 *
 * 환경변수 (Vercel 프로젝트 설정)
 *   WOOJULAB_BOT_TOKEN : @woojulab_bot 토큰 (서버에서만 사용, 절대 HTML에 넣지 않음)
 *   WOOJULAB_CHAT_ID   : 알림 받을 텔레그램 chat_id
 */

var TOKEN_ENV = 'WOOJULAB_BOT_TOKEN';
var CHAT_ENV = 'WOOJULAB_CHAT_ID';

function kstStamp(date) {
  var parts = new Intl.DateTimeFormat('ko-KR', {
    timeZone: 'Asia/Seoul',
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit',
    hour12: false
  }).formatToParts(date).reduce(function (acc, p) {
    acc[p.type] = p.value;
    return acc;
  }, {});
  return parts.year + '-' + parts.month + '-' + parts.day + ' ' + parts.hour + ':' + parts.minute + ' KST';
}

function clean(value, max) {
  if (typeof value !== 'string') return '';
  return value
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim()
    .slice(0, max);
}

function digitsOnly(value) {
  return String(value || '').replace(/[^0-9]/g, '');
}

function buildMessage(input) {
  var lines = [
    '🔔 우주랩 홈페이지 새 문의',
    '',
    '▸ 업종 : ' + input.industry,
    '▸ 상호명 : ' + (input.shop || '미입력'),
    '▸ 연락처 : ' + input.phone,
    '▸ 관심 플랜 : ' + (input.plan || '미선택'),
    '▸ 접수 시각 : ' + kstStamp(new Date())
  ];
  if (input.memo) {
    lines.push('', '💬 문의 내용', input.memo);
  }
  lines.push('', '↩ 1영업일 안에 회신 부탁드립니다.');
  return lines.join('\n');
}

function sendTelegram(token, chatId, text) {
  var controller = new AbortController();
  var timer = setTimeout(function () { controller.abort(); }, 12000);
  return fetch('https://api.telegram.org/bot' + token + '/sendMessage', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      chat_id: chatId,
      text: text,
      disable_web_page_preview: true
    }),
    signal: controller.signal
  }).then(function (r) {
    return r.json().catch(function () { return null; }).then(function (data) {
      clearTimeout(timer);
      return { status: r.status, ok: r.ok, data: data };
    });
  }, function (err) {
    clearTimeout(timer);
    throw err;
  });
}

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }
  if (req.method !== 'POST') {
    res.status(405).json({ ok: false, error: 'method_not_allowed' });
    return;
  }

  var body = req.body;
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch (e) {
      body = null;
    }
  }
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    res.status(400).json({ ok: false, error: 'invalid', message: '요청 본문을 읽을 수 없습니다.' });
    return;
  }

  var industry = clean(body.industry, 40);
  var shop = clean(body.shop, 60);
  var phoneRaw = clean(body.phone, 25);
  var phoneDigits = digitsOnly(phoneRaw);
  var memo = clean(body.memo, 1200);
  var plan = clean(body.plan, 60);

  var fields = {};
  if (!industry) fields.industry = '업종을 선택해 주세요.';
  if (phoneDigits.length < 9 || phoneDigits.length > 11) {
    fields.phone = '연락처를 정확히 입력해 주세요.';
  }
  if (Object.keys(fields).length) {
    res.status(400).json({ ok: false, error: 'invalid', fields: fields });
    return;
  }

  var token = process.env[TOKEN_ENV];
  var chatId = process.env[CHAT_ENV];
  if (!token || !chatId) {
    console.error('[inquiry] missing env', { token: !!token, chatId: !!chatId });
    res.status(500).json({ ok: false, error: 'not_configured' });
    return;
  }

  var text = buildMessage({
    industry: industry,
    shop: shop,
    phone: phoneRaw,
    memo: memo,
    plan: plan
  });

  try {
    var result = await sendTelegram(token, chatId, text);
    if (!result.ok || !result.data || !result.data.ok) {
      var reason = (result.data && result.data.description) || ('HTTP ' + result.status);
      console.error('[inquiry] telegram rejected', result.status, reason);
      res.status(502).json({ ok: false, error: 'send_failed', reason: reason });
      return;
    }
    res.status(200).json({ ok: true });
  } catch (err) {
    console.error('[inquiry] telegram request failed', err && err.message);
    res.status(502).json({ ok: false, error: 'send_failed', reason: 'network' });
  }
};
