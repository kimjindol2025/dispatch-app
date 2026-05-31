// bootstrap-wrapper.js — FreeLang PM2 무중단 래퍼 v2
// spawn 대신 require + listen 후킹으로 ready 신호 즉시 전송
const http = require("http");
const path = require("path");

const BOOTSTRAP = "/home/kimjin/freelang-v11/bootstrap.js";
const FL_ENTRY  = "/home/kimjin/kim/Desktop/kim/01_Active_Projects/dispatch-app/app/server.fl";

// http.Server.listen 후킹 — FreeLang이 Node http 모듈을 사용하므로 동작
const servers = [];
const origListen = http.Server.prototype.listen;
http.Server.prototype.listen = function (...args) {
  servers.push(this);
  this.on("listening", () => {
    if (process.send) {
      process.send("ready");  // PM2에 즉시 ready 신호
    }
  });
  return origListen.apply(this, args);
};

// graceful shutdown — kill_timeout(5000ms) 안에서 기존 요청 마무리
process.on("SIGINT", () => {
  Promise.all(servers.map((s) => new Promise((r) => s.close(r))))
    .then(() => process.exit(0));
  setTimeout(() => process.exit(0), 4500);
});

// CLI args 세팅 후 bootstrap 진입 (pm2 args 무시, FL 파일 직접 지정)
process.argv = ["node", BOOTSTRAP, "run", FL_ENTRY];
require(BOOTSTRAP);
