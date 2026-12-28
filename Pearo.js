// pearo.js - PEARO quests + Life Exp gained, interlocked with Jack Creator
export const Pearo = {
  id: "PR-001-PEAR-003", name: "PEARO", type: "HOLOGRAMETTE",
  level: 4, exp: 0, expNext: 2000,
  position: { zone: "OLD CAVE • ZONE 03", lat: 3.17, lon: 7.42, heading: "NW" },
  stats: { style:82, dance:74, speed:68, memory:88, charm:90, focus:79, groupLink:74, signal:97 },
  equipped: { scarf:true, leafCape:true, candle:true, map:true, token:true, key:true },
  deityParts: ["EYE_HORIZON"],
  log: JSON.parse(localStorage.getItem("pearo_log") || "[]"),

  quests: [
    { id:"Q.PRIM.PEARO.001", actor:"pearo_group", title:"FOLLOW THE LIGHT",
      exp:250, progress:0.6, status:"IN PROGRESS", deityPart:"EYE_HORIZON",
      explore:{ pearo_group:1, jack_creator:4 } }, // unexplored group, explored Jack
    { id:"Q.PRIM.CRE.001", actor:"jack_creator", title:"HOLD THE GROUP PATH",
      exp:400, progress:0.52, status:"SHARED", unlocks:"Q.PRIM.PEARO.001" },
    { id:"Q.SIDE.GROUP.001", actor:"jack_creator", title:"JACK CREATOR SIDE QUEST",
      exp:600, progress:0.8, status:"ACTIVE • SEEN", witnessed:true,
      impact:"group_directness_up" },
  ],

  gainExp(amount, source) {
    this.exp += amount;
    this.measure(source, amount);
    while (this.exp >= this.expNext) {
      this.exp -= this.expNext; this.level++;
      this.expNext = Math.round(this.expNext * 1.5);
      Object.keys(this.stats).forEach(k =>
        this.stats[k] = Math.min(99, this.stats[k] + 2));
      this.measure("LEVEL_UP", this.level);
    }
    this.save(); this.render();
  },

  completeQuest(id) {
    const q = this.quests.find(x => x.id === id);
    if (!q || q.status === "COMPLETE") return;
    q.progress = 1; q.status = "COMPLETE";
    // Interlock: Jack side quest directly impacts Pearo group + EXP
    if (q.actor === "jack_creator") this.stats.groupLink += 5;
    if (q.deityPart && !this.deityParts.includes(q.deityPart))
      this.deityParts.push(q.deityPart);
    this.gainExp(q.exp, id);
  },

  // Auto logging + auto measuring, no manual input needed
  measure(event, value) {
    const entry = { t:new Date().toISOString(), event, value,
      level:this.level, exp:this.exp, stats:{...this.stats},
      position:{...this.position} };
    this.log.push(entry);
    localStorage.setItem("pearo_log", JSON.stringify(this.log));
    console.log("[PEARO-LOG]", entry);
  },

  save() { localStorage.setItem("pearo_state", JSON.stringify(
    { level:this.level, exp:this.exp, stats:this.stats, quests:this.quests })); },

  render() {
    document.querySelector("#exp").textContent =
      `+${this.exp} EXP  LVL ${this.level}`;
    document.querySelector("#expBar").style.width =
      `${(this.exp/this.expNext)*100}%`;
    document.querySelector("#quests").innerHTML = this.quests.map(q => `
      <div class="quest" onclick="Pearo.completeQuest('${q.id}')">
        <b>${q.id}</b> ${q.title}<br>
        <small>${q.status} • +${q.exp} EXP • Group E${q.explore?.pearo_group ?? "-"}
        / Jack E${q.explore?.jack_creator ?? "-"}</small>
        <div class="bar"><i style="width:${q.progress*100}%"></i></div>
      </div>`).join("");
    document.querySelector("#stats").innerHTML =
      Object.entries(this.stats).map(([k,v]) =>
        `<div>${k.toUpperCase()} <div class="bar"><i style="width:${v}%"></i></div>${v}</div>`).join("");
    document.querySelector("#log").textContent =
      this.log.slice(-8).map(e => `${e.t} ${e.event} ${e.value}`).join("\n");
  }
};
window.Pearo = Pearo;
setInterval(() => Pearo.measure("AUTO_TICK", Pearo.stats.signal), 5000);