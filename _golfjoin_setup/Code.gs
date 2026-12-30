/**
 * 골프조인 예약 요청 받기 (구글 Apps Script, 0원)
 * - woolaps.uk/golfjoin/ 의 예약 요청 폼이 이 웹 앱으로 보낸 요청을 "골프조인 예약 요청" 시트에 한 줄씩 쌓고
 *   텔레그램으로 알림을 보낸다.
 * - 스크립트 속성(프로젝트 설정 > 스크립트 속성)에 넣을 값 3개:
 *     SHEET_ID   = "골프조인 예약 요청" 시트의 ID
 *     TG_TOKEN   = 텔레그램 봇 토큰 (코드에 직접 적지 말 것)
 *     TG_CHAT_ID = 알림 받을 채팅 ID
 * - 배포: 배포 > 새 배포 > 유형 "웹 앱", 실행 사용자 "나", 액세스 "모든 사용자".
 *   나온 웹 앱 주소(…/exec)를 index.html 의 REQUEST_URL 에 넣는다.
 */

function doPost(e) {
  try {
    var body = JSON.parse((e && e.postData && e.postData.contents) || '{}');

    // 봇이 채우는 숨은 칸이 차 있으면 조용히 버린다
    if (body.website) return json_({ ok: true });

    var name = clean_(body.name, 30);
    var phone = String(body.phone || '').replace(/[^0-9]/g, '');
    var people = parseInt(body.people, 10);
    if (!name || !/^01[016789][0-9]{7,8}$/.test(phone) || !(people >= 1 && people <= 4) || body.agree !== true) {
      return json_({ ok: false, error: 'invalid' });
    }

    // 같은 번호로 1분 안에 3번 넘게 오면 막는다
    var cache = CacheService.getScriptCache();
    var key = 'n_' + phone;
    var n = parseInt(cache.get(key) || '0', 10) + 1;
    cache.put(key, String(n), 60);
    if (n > 3) return json_({ ok: false, error: 'too_many' });

    var tee = body.tee || {};
    var row = [
      new Date(), name, phone, people,
      clean_(tee.date, 10), clean_(tee.time, 5), clean_(tee.region, 20), clean_(tee.course, 40), clean_(tee.id, 20),
      clean_(body.query, 100), clean_(body.kind, 20) || '요청', '새 요청'
    ];

    var props = PropertiesService.getScriptProperties();
    var lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      SpreadsheetApp.openById(props.getProperty('SHEET_ID')).getSheets()[0].appendRow(row);
    } finally {
      lock.releaseLock();
    }

    notify_(props, row);
    return json_({ ok: true });
  } catch (err) {
    console.error(err);
    return json_({ ok: false, error: 'server' });
  }
}

function doGet() {
  return json_({ ok: true, service: 'golfjoin-request' });
}

function notify_(props, r) {
  var token = props.getProperty('TG_TOKEN');
  var chat = props.getProperty('TG_CHAT_ID');
  if (!token || !chat) return;
  var text = '⛳ 골프조인 예약 요청 (' + r[10] + ')\n'
    + r[4] + ' ' + r[5] + ' · ' + r[6] + ' · ' + r[7] + '\n'
    + '인원 ' + r[3] + '명 · ' + r[1] + ' ' + r[2].replace(/(\d{3})(\d{3,4})(\d{4})/, '$1-$2-$3') + '\n'
    + (r[9] ? '말한 조건: ' + r[9] : '');
  UrlFetchApp.fetch('https://api.telegram.org/bot' + token + '/sendMessage', {
    method: 'post',
    contentType: 'application/json',
    payload: JSON.stringify({ chat_id: chat, text: text }),
    muteHttpExceptions: true
  });
}

function clean_(v, max) {
  return String(v == null ? '' : v).replace(/[\u0000-\u001f]/g, ' ').replace(/^[=+\-@]+/, '').trim().slice(0, max);
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

/** 설정 확인용: 편집기에서 한 번 실행하면 시트에 시험 줄 하나와 텔레그램 알림 하나가 간다. */
function testRequest() {
  var res = doPost({ postData: { contents: JSON.stringify({
    name: '시험', phone: '010-0000-0000', people: 2, agree: true, kind: '시험',
    tee: { id: 'T000', date: '2027-01-02', time: '07:12', region: '김해', course: '예시 김해A CC' },
    query: '토요일 오전 김해 쪽 2명'
  }) } });
  console.log(res.getContent());
}
