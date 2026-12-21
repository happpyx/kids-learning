function renderIndex() {
  return `<div class="index-page">${banner}
    <div class="hero">
      <span class="eyebrow">家长账号 · 微信登录</span>
      <span class="title">今天谁来学习？</span>
      <span class="subtitle">选一个孩子，进入他自己的学习空间</span>
    </div>
    <div class="child-list">
      <div class="child-card child-card--preschool" data-act="open-child" data-v="preschool">
        <div class="avatar avatar--preschool">小</div>
        <div class="child-main">
          <div class="child-row"><span class="child-name">幼儿园小班</span><span class="tag tag-amber">游戏化</span></div>
          <span class="child-desc">识字 · 拼音拼读 · 数苹果，打开就玩</span>
          <span class="child-meta">每日 15 分钟 · 有玩就开心</span>
        </div><span class="arrow">›</span>
      </div>
      <div class="child-card child-card--grade3" data-act="open-child" data-v="grade3">
        <div class="avatar avatar--grade3">三</div>
        <div class="child-main">
          <div class="child-row"><span class="child-name">三年级</span><span class="tag tag-green">巩固拔高</span></div>
          <span class="child-desc">语数英同步 · 每日打卡 · 连胜积分</span>
          <span class="child-meta">每日 30 分钟 · 专注连贯任务</span>
        </div><span class="arrow">›</span>
      </div>
      <div class="child-card child-card--grade5" data-act="open-child" data-v="grade5">
        <div class="avatar avatar--grade5">五</div>
        <div class="child-main">
          <div class="child-row"><span class="child-name">五年级</span><span class="tag tag-blue">补漏重建信心</span></div>
          <span class="child-desc">公式速选 · 审题拆题 · 从零英语</span>
          <span class="child-meta">每日 35–45 分钟 · 安静环境</span>
        </div><span class="arrow">›</span>
      </div>
    </div>
    <div class="parent-zone">
      <div class="parent-zone-head"><span class="lock-icon">锁</span><span class="parent-zone-title">家长设置区</span><span class="parent-zone-badge">需 PIN</span></div>
      <span class="parent-zone-desc">学习报告 · 时长管控 · 内容管理（演示版未接入）</span>
    </div>
    <span class="footer-note">一套底座 · 三个档案 · 分龄内容引擎</span>
  </div>`;
}
