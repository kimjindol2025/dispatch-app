module.exports = {
  apps: [{
    name: "dispatch-app",
    script: "./bootstrap-wrapper.js",
    cwd: "/home/kimjin/kim/Desktop/kim/01_Active_Projects/dispatch-app",
    wait_ready: true,
    listen_timeout: 8000,
    kill_timeout: 5000,
    min_uptime: "10s",
    max_restarts: 10,
    max_memory_restart: "300M",
    autorestart: true,
    env: { PORT: 40105, NODE_ENV: "production" }
  }]
};
