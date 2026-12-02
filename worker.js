export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/health") return new Response("XUser is running");
    if (request.method !== "POST") return new Response("OK");
    const secret = request.headers.get("X-Telegram-Bot-Api-Secret-Token");
    if (env.WEBHOOK_SECRET && secret !== env.WEBHOOK_SECRET) return new Response("Forbidden", { status: 403 });
    const update = await request.json();
    if (update.message) await handleMessage(update.message, env);
    if (update.callback_query) await handleCallback(update.callback_query, env);
    return new Response("OK");
  }
};

async function tg(env, method, body) {
  return fetch(`https://api.telegram.org/bot${env.BOT_TOKEN}/${method}`, {
    method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body)
  });
}
async function send(env, chat_id, text, reply_markup) {
  return tg(env, "sendMessage", { chat_id, text, parse_mode: "HTML", reply_markup });
}
const menu = { keyboard: [
  [{text:"🔎 Поиск"},{text:"⚖️ Сравнение"}],
  [{text:"✨ Оценить"},{text:"☁️ Трекер"}],
  [{text:"👤 Профиль"},{text:"ℹ️ Помощь"}]
], resize_keyboard:true };
function valid(s) { return /^[A-Za-z][A-Za-z0-9_]{4,31}$/.test(s.replace(/^@/,"").trim()); }
function score(s) {
  let n=50; if(s.length<=6)n+=20; else if(s.length<=8)n+=12; else if(s.length>=14)n-=12;
  if(!s.includes("_"))n+=8; if(!/[0-9]/.test(s))n+=8;
  if(new Set(s.toLowerCase()).size<=Math.max(2,Math.floor(s.length/3)))n-=15;
  return Math.max(0,Math.min(100,n));
}
async function handleMessage(m, env) {
  const id=m.chat.id, text=(m.text||"").trim();
  if(text==="/start") return send(env,id,"Привет! Это <b>XUser</b> — помощник для Telegram-юзернеймов. Выбери действие.\n\nВажно: реальная доступность username и статус Fragment здесь пока не проверяются.",menu);
  if(text==="/help"||text==="ℹ️ Помощь") return send(env,id,"🔎 Поиск — формат имени и ссылка на профиль.\n⚖️ Сравнение — 2–5 имён.\n✨ Оценить — условная читаемость.\n☁️ Трекер — личный список.\n👤 Профиль — счётчики.\n\nОценка не является ценой. Доступность не проверяется.",menu);
  if(text==="🔎 Поиск") return send(env,id,"Отправь username (например @example_name).");
  if(text==="✨ Оценить") return send(env,id,"Отправь username для условной оценки читаемости.");
  if(text==="⚖️ Сравнение") return send(env,id,"Отправь 2–5 username через запятую.");
  if(text==="☁️ Трекер") return send(env,id,"Трекер в этой мобильной версии пока не включён.",menu);
  if(text==="👤 Профиль") return send(env,id,`👤 Профиль\nTelegram ID: <code>${m.from.id}</code>`,menu);
  if(text.startsWith("/")) return send(env,id,"Используй /start или кнопки меню.",menu);
  if(text.includes(",")) {
    const a=text.split(",").map(x=>x.trim().replace(/^@/,""));
    if(a.length>=2&&a.length<=5&&a.every(valid)) return send(env,id,"Сравнение по условной читаемости:\n"+a.map(x=>`@${x} — ${score(x)}/100`).join("\n")+"\n\nЭто не цена и не проверка доступности.",menu);
  }
  const name=text.replace(/^@/,"");
  if(valid(name)) return send(env,id,`@${name}\nФормат: корректный\nУсловная читаемость: ${score(name)}/100\nДоступность: не проверена.\nhttps://t.me/${name}`,menu);
  return send(env,id,"Не понял запрос. Нажми /start и выбери действие.",menu);
}
async function handleCallback(q, env) {
  await tg(env,"answerCallbackQuery",{callback_query_id:q.id});
}
