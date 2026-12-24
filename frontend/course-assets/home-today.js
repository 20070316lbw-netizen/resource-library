(() => {
  const date = document.getElementById("today-date");
  const weather = document.getElementById("today-weather");
  const history = document.getElementById("today-history");
  const formatter = new Intl.DateTimeFormat("zh-CN", {
    timeZone: "Asia/Shanghai", year: "numeric", month: "long", day: "numeric", weekday: "long"
  });
  let dayKey;
  let weatherRequest = 0;

  async function json(url) {
    const response = await fetch(url, {signal: AbortSignal.timeout(8000)});
    if (!response.ok) throw new Error("请求失败");
    return response.json();
  }

  async function updateWeather() {
    const request = ++weatherRequest;
    try {
      const {current} = await json("https://api.open-meteo.com/v1/forecast?latitude=28.25&longitude=113.08&current=temperature_2m,weather_code&timezone=Asia%2FShanghai");
      if (!Number.isFinite(current.temperature_2m)) throw new Error("缺少气温");
      if (request !== weatherRequest) return;
      const code = current.weather_code;
      const conditions = {
        0: "晴", 1: "晴间多云", 2: "多云", 3: "阴", 45: "有雾", 48: "有雾",
        51: "毛毛雨", 53: "毛毛雨", 55: "毛毛雨", 56: "冻毛毛雨", 57: "冻毛毛雨",
        61: "小雨", 63: "中雨", 65: "大雨", 66: "冻雨", 67: "冻雨",
        71: "小雪", 73: "中雪", 75: "大雪", 77: "雪粒", 80: "阵雨", 81: "阵雨",
        82: "强阵雨", 85: "阵雪", 86: "强阵雪", 95: "雷阵雨", 96: "雷雨伴冰雹", 99: "雷雨伴冰雹"
      };
      const condition = conditions[code] || "天气状况未知";
      weather.textContent = `长沙 ${condition} · ${Math.round(current.temperature_2m)}°C`;
    } catch {
      if (request === weatherRequest) weather.textContent = "长沙天气暂不可用";
    }
  }

  async function updateDate() {
    const parts = Object.fromEntries(formatter.formatToParts().map(({type, value}) => [type, value]));
    const day = `${Number.parseInt(parts.month, 10)}月${Number.parseInt(parts.day, 10)}日`;
    if (day === dayKey) return;
    dayKey = day;
    const numeric = value => value.match(/\d+/)[0].padStart(2, "0");
    date.dateTime = `${parts.year}-${numeric(parts.month)}-${numeric(parts.day)}`;
    date.textContent = `${parts.year}年${day} ${parts.weekday}`;
    const article = `https://zh.wikipedia.org/wiki/${encodeURIComponent(day)}`;
    history.href = article;
    if (day === "12月15日") {
      history.textContent = "1970年，苏联金星7号首次在金星软着陆并传回地表数据。";
      history.href = "https://science.nasa.gov/deep-space-exploration/";
      return;
    }
    history.textContent = "正在加载今日世界大事…";
    try {
      const params = new URLSearchParams({action: "parse", page: day, prop: "text", format: "json", formatversion: "2", origin: "*"});
      const result = await json(`https://zh.wikipedia.org/w/api.php?${params}`);
      const template = document.createElement("template");
      template.innerHTML = result.parse.text;
      const events = [...template.content.querySelectorAll("li")].map(item => item.textContent.trim())
        .filter(content => /^\d{3,4}年[：:]/.test(content) && content.length < 190);
      const event = events.find(content => /^(19|20)\d{2}年/.test(content)) || events[0];
      if (!event) throw new Error("缺少条目");
      if (day === dayKey) history.textContent = event.replace(/\[\d+\]/g, "").trim();
    } catch {
      if (day === dayKey) history.textContent = `查看${day}的历史事件`;
    }
  }

  updateDate();
  updateWeather();
  setInterval(updateDate, 30000);
  setInterval(updateWeather, 15 * 60 * 1000);
})();
