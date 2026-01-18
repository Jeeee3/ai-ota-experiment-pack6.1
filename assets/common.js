
function qs(key, def=null){
  const u = new URL(window.location.href);
  return u.searchParams.get(key) ?? def;
}
function nowISO(){ return new Date().toISOString(); }

function makeLogger(condition){
  const pid = qs('pid','P000');
  const lang = qs('lang','en');
  const returnUrl = qs('return_url','');
  const log = [];
  function push(evt, data={}){
    log.push({t: nowISO(), pid, condition, evt, ...data});
  }
  function downloadJson(){
    const blob = new Blob([JSON.stringify({pid, condition, lang, log}, null, 2)], {type:'application/json'});
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `log_${pid}_${condition}.json`;
    a.click();
  }
  function finish(extra={}){
    push('finish', extra);
    const payload = btoa(unescape(encodeURIComponent(JSON.stringify({pid, condition, lang, log, extra}))));
    if(returnUrl){
      const u = new URL(returnUrl);
      u.searchParams.set('pid', pid);
      u.searchParams.set('condition', condition);
      u.searchParams.set('lang', lang);
      u.searchParams.set('payload', payload);
      window.location.href = u.toString();
    }else{
      alert('No return_url provided. Your log will be downloaded.');
      downloadJson();
    }
  }
  return {pid, lang, returnUrl, log, push, finish, downloadJson};
}

const I18N = {
  en: {
    brand: "H-Stay",
    subtitle: "Mock hotel booking (research)",
    taskTitle: "Task",
    taskText: "Choose ONE hotel for a 2-night stay in City H. This is a simulated booking. Think aloud throughout.",
    controlsTitle: "Your control",
    controlText: "You are always in control. You can ignore suggestions, change preferences, or browse freely at any time.",
    filtersTitle: "Filters",
    sustainable: "Sustainable stays",
    sustainableHint: "Properties with sustainability practices or certifications",
    priceRange: "Price range (per night)",
    ratingMin: "Minimum rating",
    metroMax: "Max walk to metro (min)",
    reset: "Reset",
    compare: "Compare",
    view: "View details",
    select: "Select",
    selected: "Selected",
    confirmSelect: "Confirm selection",
    continue: "Continue to survey",
    details: "Hotel details",
    sustainability: "Sustainability",
    sustainabilityText: "This property reports participation in sustainability practices. Details may be provided by the property.",
    close: "Close",
    language: "Language",
    en: "English",
    zh: "中文",
    chatTitle: "Chat assistant",
    shortlistTitle: "AI shortlist",
    addToCompare: "Add to compare",
    removeFromCompare: "Remove",
    aiPicked: "AI picked",
    send: "Send",
    placeholder: "Type your message…",
    c1_open_1: "Hi! I’m here to help you explore options and make the trade-offs clearer. You’re always in control of the final choice.",
    c1_q: "Different travelers focus on different things. For this trip, which feels closest?
A. Value & convenience first; sustainability is a bonus
B. Comfort matters, and I’d like to avoid clearly unsustainable options
C. Sustainability is important; I’m open to small trade-offs on price or location

(Reply A/B/C — or tell me in your own words.)",
    c1_ack: "Got it. I’ll keep that in mind while you explore the options. You can still compare on your own or ask me anytime.",
    c2_open_1: "Hi! I can help you search and compare hotels. Tell me anything you care about (budget, metro distance, quiet rooms, breakfast, etc.), and we’ll narrow it down step by step.",
    note: "Note: This is a research mockup. No real booking is made."
  },
  zh: {
    brand: "H·住",
    subtitle: "模拟酒店预订（研究）",
    taskTitle: "任务",
    taskText: "请在H市2晚行程中选择1家酒店。模拟预订不产生真实费用。请全程进行口述思考（think aloud）。",
    controlsTitle: "你的控制权",
    controlText: "你始终拥有最终决定权。你可以忽略建议、随时改变偏好，或自由浏览所有选项。",
    filtersTitle: "筛选",
    sustainable: "可持续住宿",
    sustainableHint: "提供可持续措施或认证的酒店",
    priceRange: "价格范围（每晚）",
    ratingMin: "最低评分",
    metroMax: "到地铁最大步行（分钟）",
    reset: "重置",
    compare: "对比",
    view: "查看详情",
    select: "选择",
    selected: "已选择",
    confirmSelect: "确认选择",
    continue: "继续进入问卷",
    details: "酒店详情",
    sustainability: "可持续性",
    sustainabilityText: "该酒店表示其参与了可持续实践。相关信息可能由酒店自行提供。",
    close: "关闭",
    language: "语言",
    en: "English",
    zh: "中文",
    chatTitle: "聊天助手",
    shortlistTitle: "AI推荐清单",
    addToCompare: "加入对比",
    removeFromCompare: "移除",
    aiPicked: "AI推荐",
    send: "发送",
    placeholder: "输入消息…",
    c1_open_1: "你好！我会帮你把酒店选择的关键信息梳理清楚、把权衡点讲明白（最终决定完全由你做）。",
    c1_q: "不同的人订酒店侧重点不一样。就这次旅行而言，哪一项更接近你的想法？
A. 我主要看重性价比和便利性，环保是加分项
B. 我希望住得舒适，但不想选择明显不环保的选项
C. 环保对我很重要，我愿意在价格或位置上做一些取舍

（回复 A/B/C 也可以；或者你用自己的话描述也行。）",
    c1_ack: "明白了。我会在你浏览选项时考虑这一点。你也可以随时自行对比，或向我提问。",
    c2_open_1: "你好！我可以帮你查找和对比酒店。你可以随便说任何偏好（预算、离地铁几分钟、是否要安静、早餐/健身房等），我们一步步缩小范围。",
    note: "提示：这是研究用的模拟页面，不会产生真实订单。"
  }
};

function t(lang, key){ return (I18N[lang] && I18N[lang][key]) || I18N.en[key] || key; }

async function loadHotels(){
  // v6.1 fix: robust path resolution for hotels.json (assets/ then root)
  const tryFetch = (url)=>fetch(url,{cache:'no-store'}).then(r=>{ if(!r.ok) throw new Error(url+' '+r.status); return r; });
  return tryFetch('assets/hotels.json')
    .catch(()=>tryFetch('hotels.json'))
    .then(r=>r.json())
    .then(data=>{
      hotels = data;
      filtered = hotels.slice();
      return hotels;
    });
}

function fmtPrice(n){ return `¥${n}`; }

function hotelTitle(h, lang){
  return lang==='zh' ? h.name_zh : h.name_en;
}
function district(h, lang){
  return lang==='zh' ? h.district_zh : h.district_en;
}
function highlights(h, lang){
  return lang==='zh' ? h.highlights_zh : h.highlights_en;
}
function cancelText(h, lang){
  return lang==='zh' ? h.cancel_zh : h.cancel_en;
}
function sustLabel(h, lang){
  return lang==='zh' ? h.sust_label_zh : h.sust_label_en;
}
function sustBlurb(h, lang){
  return lang==='zh' ? h.sust_blurb_zh : h.sust_blurb_en;
}
