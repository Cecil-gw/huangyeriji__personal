// Install before project.js reads mailbox and login data. Keep the running
// session bound to its original slot until the engine actually restarts.
window.installFiveSlots = function () {
 "use strict";
 var raw = cc.sys.localStorage, pointer = "HY_SLOT_SELECTED";
 var keys = ["MOD_SAVE_BASE","MOD_SAVE_CORE","MOD_MAIL_STORE"];
 var active = Number(raw.getItem(pointer)) || 1, frozen = false;
 function check(i) { if ([1,2,3,4,5].indexOf(i)<0) throw Error("无效存档位"); }
 check(active);
 function key(i,k) {
  check(i);
  return i === 1 || keys.indexOf(k)<0 ? k : "HY_SLOT_"+i+"_"+k;
 }
 function read(i,k) { return raw.getItem(key(i,k)); }
 function write(k,v) {
  if(v == null) raw.removeItem(k); else raw.setItem(k,String(v));
  if((raw.getItem(k) || "") !== (v == null ? "" : String(v))) throw Error("存储空间不足");
 }
 var store = {
  getItem:function(k){return read(active,k);},
  setItem:function(k,v){if(!frozen || keys.indexOf(k)<0) raw.setItem(key(active,k),v);},
  removeItem:function(k){if(!frozen || keys.indexOf(k)<0) raw.removeItem(key(active,k));}
 };
 cc.sys.localStorage = store;
 if(cc.sys.localStorage !== store) throw Error("无法加载存档位");
 function name(i){return raw.getItem("HY_NAME_"+i) || "存档 "+i;}
 function info(i){
  var b=read(i,keys[0]), c=read(i,keys[1]);
  if(!b && !c && !read(i,keys[2])) return "空存档";
  try {
   if(!b || !c || !JSON.parse(b)) return "数据不全";
   var core=JSON.parse(JSON.parse(c)[0]);
   if(!core) return "无冒险";
   return "第 "+Math.max(1,Math.ceil((Number(core.timeline || 0)+Number(dy.config.START_TIMELINE || 0))/86400))+" 天";
  } catch(e){return "数据异常";}
 }
 function save(){
  if(window.HYData && HYData.base && HYData.trySave) {
   HYData.trySave();
   if(!read(active,keys[0]) || !read(active,keys[1])) throw Error("当前进度未保存");
  }
 }
 function replace(i,values){
  check(i);
  if(i===active) throw Error("不能覆盖当前存档");
  var before=keys.map(function(k){return read(i,k);});
  try {keys.forEach(function(k,j){write(key(i,k),values[j]);});}
  catch(e){keys.forEach(function(k,j){write(key(i,k),before[j]);});throw e;}
 }
 function restart(i){
  check(i);
  write(pointer,i);
  frozen=true;
  if(window.HYTime && HYTime.stop) HYTime.stop();
  cc.game.restart();
 }
 function select(i){check(i);if(i!==active){save();restart(i);}}
 function copy(i){
  save();
  var data=keys.map(function(k){return read(active,k);});
  if(!data[0] || !data[1]) throw Error("当前没有可复制的存档");
  replace(i,data);
 }
 function erase(i){replace(i,[]);write("HY_NAME_"+i,null);}
 function rename(i,s){check(i);write("HY_NAME_"+i,String(s).trim().slice(0,6) || null);}
 window.fiveSlots={active:active,info:info,select:select,copy:copy,erase:erase,rename:rename,name:name,
  reload:function(){restart(active);}};
 cc.log("[FiveSlots] loaded "+active);
};

window.mountFiveSlots = function(){
 var scene=cc.director.getScene(), slots=window.fiveSlots;
 if(!scene || !slots || scene._hasSlots) return;
 function find(n){
  var comp=n.getComponent("SceneMain");
  if(comp && comp.btnNew) return comp;
  for(var j=0;j<n.children.length;j++){var c=find(n.children[j]);if(c)return c;}
 }
 var main=find(scene);
 if(!main) return;
 var root=cc.find("Canvas") || main.node;
 var width=cc.winSize.width,height=cc.winSize.height;
 var ink=cc.color(59,43,32), paper=cc.color(237,223,193), dark=cc.color(63,47,36,248);
 function node(parent,x,y,w,h){
  var n=new cc.Node("SlotControl");parent.addChild(n);n.setPosition(x,y);n.setContentSize(w,h);return n;
 }
 function box(parent,x,y,w,h,color){
  var n=node(parent,x,y,w,h);
  var bg=node(n,-w/2,-h/2,w,h);bg.setAnchorPoint(0,0);
  var g=bg.addComponent(cc.Graphics);g.fillColor=color;g.rect(0,0,w,h);g.fill();
  return n;
 }
 function label(parent,x,y,text,size,color){
  var n=node(parent,x,y,0,0),l=n.addComponent(cc.Label);
  l.fontSize=size;l.lineHeight=size+6;l.string=text;n.color=color;return n;
 }
 function tap(n,fn){
  n.on(cc.Node.EventType.TOUCH_START,function(e){e.stopPropagation();});
  n.on(cc.Node.EventType.TOUCH_END,function(e){
   e.stopPropagation();
   try{fn();}catch(err){cc.log("[FiveSlots] "+err);HYCommon.toast(String(err),3);}
  });
 }
 function button(parent,x,y,w,title,fn,selected){
  var n=box(parent,x,y,w,62,selected?cc.color(127,69,42):dark);
  label(n,0,0,title,26,paper);tap(n,fn);return n;
 }
 var overlay;
 function close(){if(overlay){overlay.active=false;overlay.destroy();overlay=null;}}
 function page(title){
  close();
  overlay=box(root,0,0,width*2,height*2,cc.color(0,0,0,165));overlay.zIndex=30000;
  tap(overlay,function(){});
  var panel=box(overlay,0,0,594,750,paper);
  panel.setScale(Math.min(1,(width-24)/594,(height-32)/750));
  label(panel,0,309,title,38,ink);
  return panel;
 }
 function confirm(msg,fn){
  var p=page("确认操作");
  label(p,0,85,msg,26,ink);
  button(p,-122,-100,208,"取消",list);
  button(p,122,-100,208,"确定",function(){fn();list();},true);
 }
 function edit(i){
  var p=page("重命名");
  label(p,0,175,"点击下方输入名称，最多六个字",25,ink);
  var field=box(p,0,55,440,85,cc.color(255,250,235));
  var eb=field.addComponent(cc.EditBox);eb.maxLength=6;eb.fontSize=32;eb.fontColor=ink;eb.string=slots.name(i);
  button(p,-122,-120,208,"取消",list);
  button(p,122,-120,208,"保存",function(){slots.rename(i,eb.string);list();},true);
 }
 function manage(i){
  var p=page(slots.name(i)), current=i===slots.active;
  button(p,0,185,400,"重命名",function(){edit(i);});
  if(current){
   button(p,0,75,400,"导出当前存档",function(){close();window.__startExportGameSave();});
   button(p,0,-35,400,"导入到当前存档",function(){close();window.__startImportGameSave();});
  }else{
   button(p,0,75,400,"复制当前进度到此处",function(){confirm("用当前进度覆盖「"+slots.name(i)+"」？",function(){slots.copy(i);});});
   button(p,0,-35,400,"删除此存档",function(){confirm("永久删除「"+slots.name(i)+"」？",function(){slots.erase(i);});});
  }
  button(p,0,-265,220,"返回",list);
 }
 function list(){
  var p=page("选择存档");
  for(var i=1;i<=5;i++) (function(i){
   var y=211-(i-1)*96, current=i===slots.active, state=slots.info(i);
   label(p,-186,y+17,slots.name(i),25,ink);
   label(p,-186,y-17,state,22,ink);
   button(p,24,y,160,current?"当前使用":state==="空存档"?"新建":"切换",function(){
    if(current)return close();
    confirm("保存进度并重载「"+slots.name(i)+"」？",function(){slots.select(i);});
   },current);
   button(p,194,y,132,"管理",function(){manage(i);});
  })(i);
  label(p,0,-244,"切换后，选择继续游戏或新的开始",22,ink);
  button(p,0,-310,210,"关闭",close);
 }
 var entry=button(root,width/2-101,height/2-344,176,"存档管理 "+slots.active,list);
 entry.zIndex=100;
 scene._hasSlots=true;
 cc.log("[FiveSlots] menu ready");
};

(function () {

    'use strict';
    
    // 在 main.js 的开头添加如下代码
    // Sam: 2017.8.24
    if (cc.sys.isNative) {
        window.__MOD_LOG = [];
window.__showMsg = function(m) {
 try { window.__MOD_LOG.push(m); if (window.__MOD_LOG.length > 14) window.__MOD_LOG.shift(); } catch (e) {}
 try { console.log("MOD: " + m); } catch (e) {}
 try { jsb.fileUtils.writeStringToFile(window.__MOD_LOG.join("\n"), "/sdcard/Android/data/com.tencent.tmgp.hyrjgd/files/mod_debug.txt"); } catch (e) {}
 try {
  if (!window.cc || !cc.director || !cc.director.getRunningScene) return;
  var scene = cc.director.getRunningScene();
  if (!scene) return;
  var root = (window.dy && dy.theRoot && dy.theRoot.node && dy.theRoot.node.parent) || (scene.getChildByName && scene.getChildByName("Canvas")) || scene;
  if (!root || !root.addChild) return;
  var node = root.getChildByName("MOD_LOG_NODE");
  if (!node) {
   node = new cc.Node("MOD_LOG_NODE");
   node.width = 470; node.height = 280; node.anchorX = 0; node.anchorY = 1;
   node.zIndex = 999999;
   root.addChild(node);
   var viewNode = new cc.Node("MOD_LOG_VIEW");
   viewNode.parent = node;
   viewNode.anchorX = 0;
   viewNode.anchorY = 1;
   viewNode.setContentSize(446, 256);
   viewNode.setPosition(2, -2);
   var mask = viewNode.addComponent(cc.Mask);
   mask.type = 0;
   var content = new cc.Node("MOD_LOG_CONTENT");
   content.parent = viewNode;
   content.anchorX = 0;
   content.anchorY = 1;
   content.setPosition(0, 0);
   content.setContentSize(446, 256);
   var label = content.addComponent(cc.Label);
   label.fontSize = 12; label.lineHeight = 15; label.overflow = 0;
   label.enableWrapText = true; label.horizontalAlign = 0;
   label.color = cc.color(255, 95, 95, 190);
   node._hitTest = function() { return false; };
   viewNode._hitTest = function() { return false; };
   content._hitTest = function() { return false; };
   var vw = cc.view.getVisibleSize();
   node.width = vw.width || 720;
   node.setPosition(2, vw.height - 2);
  }
  var viewNode = node.getChildByName("MOD_LOG_VIEW");
  if (viewNode) {
   var content = viewNode.getChildByName("MOD_LOG_CONTENT");
   var text = "HTTP PROBE / DEBUG\n" + window.__MOD_LOG.join("\n");
   var lines = text.split("\n").length;
   content.height = Math.max(256, lines * 15 + 10);
   content.getComponent(cc.Label).string = text;
   content.y = Math.min(0, viewNode.height - content.height);
  }
 } catch (e) {}
};
window.__httpProbe = function(method, url) {
 window.__showMsg("HTTP " + (method || "GET") + " " + (url || ""));
};
window.__installRuntimeTrace = function() {
 try {
  if (window.__runtimeTraceInstalled) return true;
  if (!window.cc || !cc.loader || !cc.loader.loadRes) return false;
  var loader = cc.loader;
  var originalLoadRes = loader.loadRes;
  loader.loadRes = function(url, type, progress, complete) {
   var parsed;
   try {
    parsed = loader._parseLoadResArgs(type, progress, complete);
   } catch (e) {
    parsed = {
     type: type,
     onProgress: typeof progress === "function" ? progress : null,
     onComplete: typeof complete === "function" ? complete : (typeof progress === "function" ? progress : null)
    };
   }
   return originalLoadRes.call(loader, url, parsed.type, parsed.onProgress, function(err, res) {
    var suffix = err ? " [" + (err.message || err) + "]" : "";
    window.__showMsg("loadRes " + (err ? "ERR" : "OK") + ": " + url + suffix);
    parsed.onComplete && parsed.onComplete(err, res);
   });
  };
  window.__runtimeTraceInstalled = true;
  return true;
 } catch (e) {}
 return false;
};
window.__errorHandler = function(file, line, error) {
 window.__showMsg("ERR: " + (error || "") + " @" + (file || "") + ":" + line);
};
window.__MOD_LINK = "https://github.com/Cecil-gw/huangyeriji__personal";
window.__modShowLink = function() {
 try {
  if (!window.HYCommon) return;
  if (HYCommon.alertSelect) HYCommon.alertSelect("\u9879\u76ee\u5730\u5740", "github.com/Cecil-gw/huangyeriji__personal", "\u590d\u5236\u94fe\u63a5", "\u5173\u95ed", function() { try { dy.utils.tryCopy(window.__MOD_LINK); } catch (e) {} }, null, 0.3);
  else HYCommon.alert("\u9879\u76ee\u5730\u5740", "github.com/Cecil-gw/huangyeriji__personal", "\u786e\u5b9a", null);
 } catch (e) {}
};
window.__iconTex = {};
window.__loadIcon = function(path, cb) {
 try {
  if (window.__iconTex[path]) return cb(window.__iconTex[path]);
  var url = (cc.url && cc.url.raw) ? cc.url.raw("resources/" + path) : jsb.fileUtils.fullPathForFilename("res/raw-assets/resources/" + path);
  cc.loader.load(url, function(err, tex) {
   if (err || !tex) { window.__showMsg("icon ERR: " + path); return; }
   window.__iconTex[path] = tex; cb(tex);
  });
 } catch (e) {}
};
window.__loadPackedTexture = function(name, cb) {
 try {
  var paths = [
   "res/raw-assets/resources/Texture/MOD/" + name,
   "resources/Texture/MOD/" + name,
   "assets/res/raw-assets/resources/Texture/MOD/" + name
  ];
  var data = null;
  for (var i = 0; i < paths.length; i++) {
   try { data = jsb.fileUtils.getDataFromFile(paths[i]); } catch (e) {}
   if (data) break;
  }
  if (!data) return false;
  var dst = jsb.fileUtils.getWritablePath() + "mod_" + name;
  jsb.fileUtils.writeDataToFile(data, dst);
  var tex = cc.textureCache.addImage(dst);
  tex && cb && cb(tex);
  return !!tex;
 } catch (e) {}
 return false;
};
window.__applySpeedScale = function(scale) {
 try {
  window.__spdScale = scale;
  cc.director.getScheduler().setTimeScale(scale);
  if (!window.__dtPatched && cc.director.calculateDeltaTime) {
   window.__dtPatched = true;
   var originalDeltaTime = cc.director.calculateDeltaTime.bind(cc.director);
   cc.director.calculateDeltaTime = function() {
    return originalDeltaTime() * (window.__spdScale || 1);
   };
  }
  if (!window.__amPatched) {
   var actionManager = cc.director.getActionManager && cc.director.getActionManager();
   if (actionManager && actionManager.update) {
    window.__amPatched = true;
    var originalActionUpdate = actionManager.update.bind(actionManager);
    actionManager.update = function(dt) {
     return originalActionUpdate(dt * (window.__spdScale || 1));
    };
   }
  }
  if (!window.__anmPatched) {
   var animationManager = cc.director.getAnimationManager && cc.director.getAnimationManager();
   if (animationManager && animationManager.update) {
    window.__anmPatched = true;
    var originalAnimationUpdate = animationManager.update.bind(animationManager);
    animationManager.update = function(dt) {
     return originalAnimationUpdate(dt * (window.__spdScale || 1));
    };
   }
  }
 } catch (e) {}
};
window.__makeSpeedBtn = function() {
 try {
  if (!window.cc || !cc.director) return;
  var scene = cc.director.getRunningScene && cc.director.getRunningScene();
  var root = (window.dy && dy.theRoot && dy.theRoot.node && dy.theRoot.node.parent) || cc.find("Canvas") || scene;
  if (!root || !root.addChild) return;
  var panel = root.getChildByName("MOD_LOG_NODE");
  var parentNode = panel || root;
  var btn = parentNode.getChildByName("MOD_SPEED_BTN");
  if (btn) { window.__speedBtn = btn; return; }
  btn = new cc.Node("MOD_SPEED_BTN");
  btn.zIndex = 99999;
  parentNode.addChild(btn);
  var vs = cc.view.getVisibleSize();
  var w = vs.width || 720;
  var h = vs.height || 1280;
  var pos = panel ? cc.p(w - 52, -46) : cc.p(w - 50, h - 42);
  btn.setPosition(pos);
  btn.setContentSize(76, 76);
  var g = btn.addComponent(cc.Graphics);
  g.fillColor = cc.color(0, 0, 0, 175);
  g.circle(0, 0, 36); g.fill();
  g.strokeColor = cc.color(255, 90, 90, 255); g.lineWidth = 3; g.circle(0, 0, 36); g.stroke();
  var bl = btn.addComponent(cc.Label);
  bl.fontSize = 24;
  bl.string = "x1";
  bl.color = cc.color(255, 80, 80);
  window.__speedLabel = bl;
  window.__speedBtn = btn;
  window.__loadIcon("Texture/MOD/speed_icon.png", function(tex) {
   try {
    var icon = new cc.Node("icon");
    icon.parent = btn;
    icon.setContentSize(64, 64);
    var sp = icon.addComponent(cc.Sprite);
    sp.sizeMode = cc.Sprite.SizeMode.CUSTOM;
    sp.spriteFrame = new cc.SpriteFrame(tex);
    if (window.__speedLabel) window.__speedLabel.node.active = false;
   } catch (e) {}
  });
  var listener = cc.EventListener.create({ event: cc.EventListener.TOUCH_ONE_BY_ONE, swallowTouches: false,
   onTouchBegan: function(touch, ev) {
    try {
     var loc = btn.convertToNodeSpace(touch.getLocation());
     if (loc.x >= -50 && loc.x <= 50 && loc.y >= -50 && loc.y <= 50) {
      var speeds = [1, 2, 3, 4, 5];
      window.__speedIdx = ((window.__speedIdx || 0) + 1) % speeds.length;
      var sc = speeds[window.__speedIdx];
      window.__applySpeedScale(sc);
      if (window.__speedLabel) { window.__speedLabel.node.active = true; window.__speedLabel.string = "x" + sc; }
      window.__showMsg && window.__showMsg("speed = x" + sc);
      return true;
     }
    } catch (e) {}
    return false;
   },
   onTouchEnded: function() { try { if (window.__speedLabel) window.__speedLabel.node.active = false; } catch (e) {} }
  });
  cc.eventManager.addListener(listener, btn);
  window.__showMsg("speed btn ready at " + Math.round(pos.x) + "," + Math.round(pos.y) + " parent=" + (parentNode.name || "root"));
 } catch (e) { window.__showMsg && window.__showMsg("speed btn ERR: " + e); }
};
window.__findNodeDeep = function(node, name) {
 try {
  if (!node) return null;
  if (node.name === name) return node;
  var children = node.children || [];
  for (var i = 0; i < children.length; i++) {
   var found = window.__findNodeDeep(children[i], name);
   if (found) return found;
  }
 } catch (e) {}
 return null;
};
window.__addTouch = function(node, handler) {
 var listener = cc.EventListener.create({
  event: cc.EventListener.TOUCH_ONE_BY_ONE,
  swallowTouches: true,
  onTouchBegan: function(touch) {
   try {
    var local = node.convertToNodeSpace(touch.getLocation());
    if (Math.abs(local.x) <= node.width / 2 && Math.abs(local.y) <= node.height / 2) {
     handler();
     return true;
    }
   } catch (e) {}
   return false;
  }
 });
 cc.eventManager.addListener(listener, node);
};
window.__setStrategyPause = function(paused) {
 try {
  var scheduler = cc.director.getScheduler();
  if (paused) {
   window.__strategyPrevScale = scheduler.getTimeScale ? scheduler.getTimeScale() : (window.__spdScale || 1);
   if (HYTime && HYTime.lockPause) HYTime.lockPause("MOD_STRATEGY"); else if (HYTime && HYTime.pause) HYTime.pause();
   if (scheduler.setTimeScale) scheduler.setTimeScale(0);
  } else {
   if (HYTime && HYTime.lockResume) HYTime.lockResume("MOD_STRATEGY"); else if (HYTime && HYTime.resume) HYTime.resume();
   if (scheduler.setTimeScale) scheduler.setTimeScale(window.__strategyPrevScale || window.__spdScale || 1);
  }
 } catch (e) {}
};
window.__strategyText = [
 "◆ 基础准备",
 "",
 "1. 完成五个角色序章：",
 "朱莉《坎贝尔家族》",
 "罗兰《大航海时代》",
 "贝恩《新的任务》",
 "野食小哥《野食小哥》",
 "基德《赌注》",
 "",
 "2. 主要地点解锁顺序：",
 "海岸通关后，第1天解锁竹林。",
 "沼泽湿地通关后，第1天解锁火山。",
 "火山通关后，第1天解锁绿洲。",
 "绿洲通关后，第1天解锁戈壁遗迹。",
 "雪原通关后，第1天解锁野人洞窟。",
 "黑暗囚室需要地点11、19、21通关，并满足剧情条件。",
 "",
 "3. 角色终局不是单独一条路线。",
 "必须先完成五条公共离岛路线，再完成对应角色的专属离岛路线。",
 "",
 "━━━━━━━━━━━━━━",
 "◆ 离岛结局触发条件",
 "",
 "【躁动火山】",
 "前置任务：完成《明暗交错》。",
 "地点要求：火山、戈壁遗迹、野人洞窟全部解锁并通关。",
 "完成后在离岛界面选择躁动火山出发。",
 "",
 "【部落胜利】",
 "前置任务：帮助友好土著赢下部落冲突。",
 "冲突胜利后触发部落胜利离岛路线。",
 "",
 "【七彩汇聚】",
 "前置任务：先在灌木丛完成《神秘圆球》。",
 "任务要求：收集七种颜色的圆球。",
 "集齐后回家触发七彩汇聚离岛路线。",
 "",
 "【猪皮竹筏】",
 "前置任务：完成五个角色序章。",
 "地点要求：竹林解锁。",
 "准备要求：出发时带齐猪皮和粗壮竹子。",
 "",
 "【研究日志】",
 "前置任务：进入生物研究室。",
 "任务要求：通关生物研究室，取得研究员服装和研究资料。",
 "",
 "【奇异装置】",
 "前置任务：进入沉船隔间内侧。",
 "任务要求：通关隔间内侧并修复奇异装置。",
 "",
 "【热浮计划】",
 "人物路线：贝恩线。",
 "前置剧情：完成《异乡故知》。",
 "地点要求：海盗营地解锁并通关。",
 "",
 "【帆船计划】",
 "人物路线：朱莉线。",
 "前置剧情：完成《兄妹重逢》。",
 "地点要求：海盗营地解锁并通关。",
 "",
 "【至高之地】",
 "人物路线：基德线。",
 "前置剧情：完成《囚犯奈特》。",
 "地点要求：至高之地解锁，并击败食人族守卫通关。",
 "",
 "【意外收获】",
 "人物路线：罗兰线。",
 "前置剧情：完成罗兰线对应的《异乡故知》。",
 "地点要求：圣果树解锁并通关。",
 "",
 "【古代遗迹】",
 "人物路线：野食小哥线。",
 "前置任务：完成古代遗迹事件链。",
 "取得石板线索后，准备遗迹祭坛需要的材料并出发。",
 "",
 "━━━━━━━━━━━━━━",
 "◆ 猪皮竹筏判定",
 "",
 "普通模式：出发后固定进入《无帆之船》。",
 "挑战模式：",
 "1. 当前难度不能为0。",
 "2. 成就3010累计至少完成3次。",
 "3. 出发时随机判定命中。",
 "满足以上三项才进入《希望之舟》。",
 "",
 "━━━━━━━━━━━━━━",
 "◆ 角色终局",
 "",
 "所有角色都必须先完成五条公共结局：",
 "火山喷发",
 "方舟计划",
 "宝藏现世",
 "五十一区",
 "水中行舟",
 "",
 "【罗兰·圣杰曼】",
 "额外完成意外收获线，触发《归家之途》。",
 "",
 "【朱莉·坎贝尔】",
 "额外完成帆船计划线，触发《重返家园》。",
 "",
 "【贝恩·邦德】",
 "额外完成热浮计划线，触发《热浮气球》。",
 "",
 "【野食小哥】",
 "额外完成古代遗迹线，触发《穿越时空》。",
 "",
 "【基德】",
 "额外完成至高之地线，触发《孤独的高塔》。"
].join("\n");
window.__closeStrategyPanel = function() {
 try {
  var root = cc.find("Canvas") || (cc.director.getRunningScene && cc.director.getRunningScene());
  var panel = root && root.getChildByName("MOD_STRATEGY_PANEL");
  if (panel) panel.destroy();
  window.__strategySourceBtn = null;
  window.__strategyOpen = false;
  window.__setStrategyPause(false);
 } catch (e) {}
};
window.__openStrategyPanel = function() {
 try {
  if (window.__strategyOpen) return;
  var root = cc.find("Canvas") || (cc.director.getRunningScene && cc.director.getRunningScene());
  if (!root || !root.addChild) return;
  window.__strategyOpen = true;
  window.__setStrategyPause(true);
  var vs = cc.view.getVisibleSize();
  var w = vs.width || 720;
  var h = vs.height || 1280;
  var panel = new cc.Node("MOD_STRATEGY_PANEL");
  panel.zIndex = 999999999;
  panel.setContentSize(w, h);
  root.addChild(panel);
  var shade = new cc.Node("shade");
  shade.parent = panel;
  shade.setContentSize(w, h);
  var sg = shade.addComponent(cc.Graphics);
  sg.fillColor = cc.color(0, 0, 0, 175);
  sg.rect(-w / 2, -h / 2, w, h); sg.fill();
  window.__addTouch(shade, function() {});
  var board = new cc.Node("board");
  board.parent = panel;
  board.setContentSize(600, 1066);
  var fallbackBg = new cc.Node("fallbackBg");
  fallbackBg.parent = board;
  var fbg = fallbackBg.addComponent(cc.Graphics);
  fbg.fillColor = cc.color(58, 43, 33, 255);
  fbg.rect(-300, -533, 600, 1066); fbg.fill();
  fbg.strokeColor = cc.color(186, 150, 96, 255);
  fbg.lineWidth = 3; fbg.rect(-300, -533, 600, 1066); fbg.stroke();
  var bgNode = new cc.Node("bg");
  bgNode.parent = board;
  bgNode.setContentSize(600, 1066);
  var bg = bgNode.addComponent(cc.Sprite);
  bg.sizeMode = cc.Sprite.SizeMode.CUSTOM;
  window.__loadPackedTexture("strategy_panel.png", function(tex) {
   try {
    bg.spriteFrame = new cc.SpriteFrame(tex);
    fallbackBg.active = false;
   } catch (e) {}
  });
  var title = new cc.Node("title");
  title.parent = board;
  title.setPosition(0, 480);
  var tl = title.addComponent(cc.Label);
  tl.fontSize = 34;
  tl.string = "通关触发条件";
  tl.color = cc.color(244, 226, 188, 255);
  var view = new cc.Node("view");
  view.parent = board;
  view.setContentSize(520, 760);
  view.setPosition(0, -28);
  var mask = view.addComponent(cc.Mask);
  mask.type = 0;
  var scroll = view.addComponent(cc.ScrollView);
  scroll.vertical = true;
  scroll.horizontal = false;
  scroll.inertia = true;
  scroll.brake = 0.55;
  var content = new cc.Node("content");
  content.parent = view;
  content.anchorX = 0;
  content.anchorY = 1;
  content.setPosition(-250, 380);
  var contentHeight = Math.max(1600, window.__strategyText.split("\n").length * 32 + 260);
  content.setContentSize(500, contentHeight);
  var text = content.addComponent(cc.Label);
  text.fontSize = 19;
  text.lineHeight = 26;
  text.overflow = 0;
  text.enableWrapText = true;
  text.horizontalAlign = 0;
  text.verticalAlign = 0;
  text.color = cc.color(67, 49, 34, 255);
  text.string = window.__strategyText;
  scroll.content = content;
  scroll.scrollToTop(0);
  var close = new cc.Node("close");
  close.parent = board;
  close.setContentSize(150, 54);
  close.setPosition(0, -476);
  var closeSpr = close.addComponent(cc.Sprite);
  closeSpr.sizeMode = cc.Sprite.SizeMode.CUSTOM;
  window.__loadPackedTexture("strategy_close.png", function(tex) {
   try { closeSpr.spriteFrame = new cc.SpriteFrame(tex); } catch (e) {}
  });
  var cl = new cc.Node("label");
  cl.parent = close;
  var clb = cl.addComponent(cc.Label);
  clb.fontSize = 24;
  clb.string = "关闭";
  clb.color = cc.color(244, 226, 188, 255);
  window.__addTouch(close, window.__closeStrategyPanel);
  var topBtn = new cc.Node("MOD_STRATEGY_TOP_BTN");
  topBtn.parent = panel;
  topBtn.zIndex = 1000000000;
  topBtn.setContentSize(82, 88);
  var sourceBtn = window.__strategySourceBtn;
  if (sourceBtn) {
   var worldPos = sourceBtn.convertToWorldSpaceAR(cc.v2(0, 0));
   topBtn.setPosition(panel.convertToNodeSpaceAR(worldPos));
  } else {
   topBtn.setPosition(w / 2 - 70, h / 2 - 70);
  }
  var topIcon = new cc.Node("icon");
  topIcon.parent = topBtn;
  topIcon.setContentSize(80, 80);
  var topSpr = topIcon.addComponent(cc.Sprite);
  topSpr.sizeMode = cc.Sprite.SizeMode.CUSTOM;
  window.__loadPackedTexture("strategy_icon.png", function(tex) {
   try { topSpr.spriteFrame = new cc.SpriteFrame(tex); } catch (e) {}
  });
  window.__addTouch(topBtn, window.__closeStrategyPanel);
 } catch (e) {
  window.__strategyOpen = false;
  window.__setStrategyPause(false);
  window.__showMsg && window.__showMsg("strategy ERR: " + e);
 }
};
window.__makeStrategyBtn = function() {
 try {
  if (!window.cc || !cc.director) return;
  var scene = cc.director.getRunningScene && cc.director.getRunningScene();
  var root = (window.dy && dy.theMainHeader && dy.theMainHeader.node) || cc.find("Canvas") || scene;
  if (!root) return;
  var speed = window.__findNodeDeep(root, "MOD_SPEED_BTN");
  var host = speed ? speed.parent : window.__findNodeDeep(root, "ItemTime");
  if (!host) return;
  var x = speed ? speed.x + 90 : 82;
  var y = speed ? speed.y : (host.height || 56) / 2 + 38;
  var btn = host.getChildByName("MOD_STRATEGY_BTN");
  if (btn && btn.__modBound) {
   btn.active = true;
   btn.setPosition(x, y);
   return;
  }
  if (btn) btn.destroy();
  btn = new cc.Node("MOD_STRATEGY_BTN");
  btn.zIndex = 99999;
  btn.setContentSize(82, 88);
  btn.setPosition(x, y);
  host.addChild(btn);
  var icon = new cc.Node("icon");
  icon.parent = btn;
  icon.setContentSize(80, 80);
  var iconSpr = icon.addComponent(cc.Sprite);
  iconSpr.sizeMode = cc.Sprite.SizeMode.CUSTOM;
  var fallback = new cc.Node("fallback");
  fallback.parent = btn;
  var fg = fallback.addComponent(cc.Graphics);
  fg.fillColor = cc.color(58, 43, 33, 220);
  fg.rect(-40, -40, 80, 80); fg.fill();
  fg.strokeColor = cc.color(184, 151, 102, 235);
  fg.lineWidth = 2; fg.rect(-40, -40, 80, 80); fg.stroke();
  var fl = new cc.Node("label");
  fl.parent = fallback;
  var flb = fl.addComponent(cc.Label);
  flb.fontSize = 20;
  flb.string = "攻略";
  flb.color = cc.color(245, 222, 176, 255);
  var showStrategyIcon = function(tex) {
   try {
    if (!tex) return;
    iconSpr.spriteFrame = new cc.SpriteFrame(tex);
    fallback.active = false;
   } catch (e) {}
  };
  window.__loadPackedTexture("strategy_icon.png", showStrategyIcon);
  window.__addTouch(btn, function() {
   try { dy.audio.playEffect("click_wood"); } catch (e) {}
   window.__strategySourceBtn = btn;
   if (window.__strategyOpen) {
    window.__closeStrategyPanel();
    return;
   }
   window.__openStrategyPanel();
  });
  btn.__modBound = true;
 } catch (e) {}
};
window.__hasStoragePermission = function() {
 try { return jsb.reflection.callStaticMethod("com/dygame/common/ModSavePicker", "hasStoragePermission", "()Z"); } catch (e) {}
 return false;
};
window.__requestStoragePermission = function() {
 try { jsb.reflection.callStaticMethod("com/dygame/common/ModSavePicker","requestStoragePermission","()V"); }
 catch(e) { HYCommon.toast("可通过系统文件选择器授权单个文件",2); }
};
window.__pickSave = function(action,expected,callback) {
 if(window.__pickerBusy) return;
 window.__pickerBusy = true;
 var bridge = "com/dygame/common/ModSavePicker";
 function finish(result) {
  window.__pickerBusy = false;
  callback(result === expected,result);
 }
 function poll(left) {
  var result;
  try { result = jsb.reflection.callStaticMethod(bridge,"getResult","()Ljava/lang/String;"); }
  catch(e) { return finish("无法读取系统返回结果"); }
  if(result) return finish(result);
  if(!left) return finish("等待超时，请重试");
  setTimeout(function(){poll(left-1);},300);
 }
 try { jsb.reflection.callStaticMethod(bridge,action,"()V"); }
 catch(e) { return finish("无法打开系统文件选择器"); }
 poll(1200);
};
window.__ensureStoragePermission = function(callback) {
 if(!window.__pickerBusy) callback();
};
window.__writeSaveExportTemp = function() {
 try {
  if (window.HYData && HYData.trySave) HYData.trySave();
  var values = {};
  var keys = ["MOD_SAVE_BASE", "MOD_SAVE_CORE", "MOD_MAIL_STORE"];
  for (var i = 0; i < keys.length; i++) {
   var value = dy.stat.get(keys[i], "");
   if (value !== "") values[keys[i]] = value;
  }
  if (!values.MOD_SAVE_BASE || !values.MOD_SAVE_CORE) {
   HYCommon.toast("没有可导出的存档", 2);
   return false;
  }
  var payload = {
   format: "hyrjgd-local-save",
   version: 1,
   exportedAt: new Date().toString(),
   values: values
  };
  var text = JSON.stringify(payload);
  if (encodeURIComponent(text).replace(/%../g,"x").length > 8388608) throw Error("存档超过8 MB");
  jsb.reflection.callStaticMethod("com/dygame/common/ModSavePicker","setExportText","(Ljava/lang/String;)V",text);
  return text;
 } catch (e) {
  HYCommon.toast("导出失败：" + e, 2.5);
  return false;
 }
};
window.__startExportGameSave = function() {
 window.__ensureStoragePermission(function() {
  var text = window.__writeSaveExportTemp();
  if (!text) return;
  window.__pickSave("openExportPicker", "EXPORT_OK", function(ok, result) {
   if (ok) HYCommon.alert("导出完成", "存档已保存到所选位置。", "确定");
   else if (result === "CANCELLED") HYCommon.toast("已取消导出", 1.5);
   else HYCommon.alert("导出失败", "系统未完成文件保存：" + result, "确定");
  });
 });
};
window.__importGameSave = function() {
 try {
  var text = "";
  try {
   text = jsb.reflection.callStaticMethod("com/dygame/common/ModSavePicker", "getImportText", "()Ljava/lang/String;");
  } catch (e) {}
  if (!text) throw Error("文件为空");
  var payload = JSON.parse(text.trim());
  if (payload && payload.values && (payload.format !== "hyrjgd-local-save" || payload.version !== 1)) throw Error("存档版本不支持");
  var values = payload && payload.values ? payload.values : payload;
  if (!values || !values.MOD_SAVE_BASE || !values.MOD_SAVE_CORE) {
   HYCommon.alert("导入失败", "文件不是有效的存档导出文件", "确定");
   return;
  }
  var keys = ["MOD_SAVE_BASE","MOD_SAVE_CORE"];
  if (!("MOD_MAIL_STORE" in values)) values.MOD_MAIL_STORE = "[]"; keys.push("MOD_MAIL_STORE");
  keys.forEach(function(k,i){
   if(typeof values[k] !== "string") throw Error("存档格式错误");
   var obj = JSON.parse(values[k]);
   if(i ? !Array.isArray(obj) : (!obj || typeof obj !== "object" || Array.isArray(obj))) throw Error("存档内容无效");
  });
  HYCommon.alertSelect("导入存档","将覆盖当前进度，建议先导出备份。继续吗？","导入","取消",function(){
   var old = [], n = 0;
   try {
    keys.forEach(function(k){ old.push(dy.stat.get(k,"")); });
    while(n < keys.length) {
     var k = keys[n++];
     dy.stat.set(k,values[k]);
     if(dy.stat.get(k,"") !== values[k]) throw Error("写入校验失败");
    }
   } catch(e) {
    try { while(n) { n--; dy.stat.set(keys[n],old[n]); } }
    catch(err) { return HYCommon.alert("恢复失败","请使用备份恢复存档","确定"); }
    return HYCommon.alert("导入失败",String(e),"确定");
   }
   window.fiveSlots.reload();
  },function(){});
 } catch (e) {
  HYCommon.toast("导入失败：" + e, 2.5);
 }
};
window.__startImportGameSave = function() {
 window.__ensureStoragePermission(function() {
  window.__pickSave("openImportPicker", "IMPORT_OK", function(ok, result) {
   if (ok) window.__importGameSave();
   else if (result === "CANCELLED") HYCommon.toast("已取消导入", 1.5);
   else HYCommon.alert("导入失败", "系统未完成文件读取：" + result, "确定");
  });
 });
};
window.__installSaveButtons = function(panel) {
 try {
  var root = panel && (panel.nodContainer || panel.node);
  if (!root || root.getChildByName("MOD_SAVE_BUTTONS")) return;
  var holder = new cc.Node("MOD_SAVE_BUTTONS");
  holder.parent = root;
  holder.zIndex = 9999;
  holder.setPosition(0, -448);
  var createButton = function(name, title, texture, x, handler) {
   var btn = new cc.Node(name);
   btn.parent = holder;
   btn.setContentSize(190, 66);
   btn.setPosition(x, 0);
   var bg = btn.addComponent(cc.Graphics);
   bg.fillColor = cc.color(232, 216, 187, 255);
   bg.rect(0, 0, 190, 66); bg.fill();
   bg.strokeColor = cc.color(58, 43, 33, 255);
   bg.lineWidth = 3; bg.rect(0, 0, 190, 66); bg.stroke();
   var iconNode = new cc.Node("icon");
   iconNode.parent = btn;
   iconNode.setPosition(-56, 0);
   iconNode.setContentSize(60, 60);
   var iconSprite = iconNode.addComponent(cc.Sprite);
   iconSprite.sizeMode = cc.Sprite.SizeMode.CUSTOM;
   window.__loadPackedTexture(texture, function(tex) {
    try { iconSprite.spriteFrame = new cc.SpriteFrame(tex); } catch (e) {}
   });
   var label = new cc.Node("label");
   label.parent = btn;
   label.setPosition(24, 0);
   var lb = label.addComponent(cc.Label);
   lb.fontSize = 20;
   lb.string = title;
   label.color = cc.color(58, 43, 33, 255);
   window.__addTouch(btn, handler);
  };
  createButton("MOD_IMPORT_SAVE", "导入", "save_import.png", -100, window.__startImportGameSave);
  createButton("MOD_EXPORT_SAVE", "导出", "save_export.png", 100, window.__startExportGameSave);
  if (!window.__hasStoragePermission() && !window.__savePermissionPrompted) {
   window.__savePermissionPrompted = true;
   window.__requestStoragePermission();
  }
 } catch (e) {
  try { window.__showMsg("save buttons ERR: " + e); } catch (ignored) {}
 }
};
window.__modInstall = function() {
 try {
  if (window.__hooksInstalled) return;
  window.__hooksInstalled = true;
  var genPatched = false;
  var tries = 0;
  var iv = setInterval(function() {
   tries++;
      try {
    if (window.cc && cc.director && cc.loader) {
     window.__installRuntimeTrace();
     if (!cc.director.__modSceneHooked) {
      cc.director.__modSceneHooked = true;
      var originalLoadScene = cc.director.loadScene;
      cc.director.loadScene = function(n, cb, unloadCb) {
       window.__showMsg("loadScene: " + n);
       var result = originalLoadScene.call(cc.director, n, function(e) {
        window.__showMsg(e ? "scene ERR: " + n + " [" + (e.message || e) + "]" : "scene OK: " + n);
        setTimeout(function() { window.__makeSpeedBtn(); }, 300);
        cb && cb(e);
       }, unloadCb);
       if (result === false) window.__showMsg("scene ERR: " + n);
       return result;
      };
     }
     try { window.__makeSpeedBtn(); } catch (e) {}
     if (!genPatched && window.dy && dy.utils && dy.utils.genSign) {
      dy.utils.genSign = function(e) { return ""; };
      genPatched = true;
     }
     if (window.__runtimeTraceInstalled && cc.director.__modSceneHooked && genPatched) clearInterval(iv);
    }
   } catch (e) {}
   if (tries > 120) clearInterval(iv);
  }, 100);
 } catch (e) {}
};
window.__modInstall();

        var storagePath = ((jsb.fileUtils ? jsb.fileUtils.getWritablePath() : '/') + '7f3c9d2e5a814b60c0d4e9f1a2b3c4d5/');
        var searchPaths = [storagePath, 'res/raw-assets/', ''];
        jsb.fileUtils.setSearchPaths(searchPaths);

        void 0; /* hotfix disabled by mod */
    }
    // Sam: end

    function boot () {

        var settings = window._CCSettings;
        window._CCSettings = undefined;

        if ( !settings.debug ) {
            var uuids = settings.uuids;

            var rawAssets = settings.rawAssets;
            var assetTypes = settings.assetTypes;
            var realRawAssets = settings.rawAssets = {};
            for (var mount in rawAssets) {
                var entries = rawAssets[mount];
                var realEntries = realRawAssets[mount] = {};
                for (var id in entries) {
                    var entry = entries[id];
                    var type = entry[1];
                    // retrieve minified raw asset
                    if (typeof type === 'number') {
                        entry[1] = assetTypes[type];
                    }
                    // retrieve uuid
                    realEntries[uuids[id] || id] = entry;
                }
            }

            var scenes = settings.scenes;
            for (var i = 0; i < scenes.length; ++i) {
                var scene = scenes[i];
                if (typeof scene.uuid === 'number') {
                    scene.uuid = uuids[scene.uuid];
                }
            }

            var packedAssets = settings.packedAssets;
            for (var packId in packedAssets) {
                var packedIds = packedAssets[packId];
                for (var j = 0; j < packedIds.length; ++j) {
                    if (typeof packedIds[j] === 'number') {
                        packedIds[j] = uuids[packedIds[j]];
                    }
                }
            }
        }

        // init engine
        var canvas;

        if (cc.sys.isBrowser) {
            canvas = document.getElementById('GameCanvas');
        }

        function setLoadingDisplay () {
            // Loading splash scene
            var splash = document.getElementById('splash');
            var progressBar = splash.querySelector('.progress-bar span');
            cc.loader.onProgress = function (completedCount, totalCount, item) {
                var percent = 100 * completedCount / totalCount;
                if (progressBar) {
                    progressBar.style.width = percent.toFixed(2) + '%';
                }
            };
            splash.style.display = 'block';
            progressBar.style.width = '0%';

            cc.director.once(cc.Director.EVENT_AFTER_SCENE_LAUNCH, function () {
                splash.style.display = 'none';
            });
        }

        var onStart = function () {
            cc.view.resizeWithBrowserSize(true);

            if (!false) {
                // UC browser on many android devices have performance issue with retina display
                if (cc.sys.os !== cc.sys.OS_ANDROID || cc.sys.browserType !== cc.sys.BROWSER_TYPE_UC) {
                    cc.view.enableRetina(true);
                }
                if (cc.sys.isBrowser) {
                    setLoadingDisplay();
                }

                if (cc.sys.isMobile) {
                    if (settings.orientation === 'landscape') {
                        cc.view.setOrientation(cc.macro.ORIENTATION_LANDSCAPE);
                    }
                    else if (settings.orientation === 'portrait') {
                        cc.view.setOrientation(cc.macro.ORIENTATION_PORTRAIT);
                    }
                    // qq, wechat, baidu
                    cc.view.enableAutoFullScreen(
                        cc.sys.browserType !== cc.sys.BROWSER_TYPE_BAIDU &&
                        cc.sys.browserType !== cc.sys.BROWSER_TYPE_WECHAT &&
                        cc.sys.browserType !== cc.sys.BROWSER_TYPE_MOBILE_QQ
                    );
                }
                
                // Limit downloading max concurrent task to 2,
                // more tasks simultaneously may cause performance draw back on some android system / brwosers.
                // You can adjust the number based on your own test result, you have to set it before any loading process to take effect.
                if (cc.sys.isBrowser && cc.sys.os === cc.sys.OS_ANDROID) {
                    cc.macro.DOWNLOAD_MAX_CONCURRENT = 2;
                }
            }

            // init assets
            cc.AssetLibrary.init({
                libraryPath: 'res/import',
                rawAssetsBase: 'res/raw-',
                rawAssets: settings.rawAssets,
                packedAssets: settings.packedAssets,
                md5AssetsMap: settings.md5AssetsMap
            });

            var launchScene = settings.launchScene;

            // load scene
            cc.director.loadScene(launchScene, null,
                function () {
                    if (cc.sys.isBrowser) {
                        // show canvas
                        canvas.style.visibility = '';
                        var div = document.getElementById('GameDiv');
                        if (div) {
                            div.style.backgroundImage = '';
                        }
                    }
                    cc.loader.onProgress = null;
                    console.log('Success to load scene: ' + launchScene);
                }
            );
        };

        // jsList
        var jsList = settings.jsList;
        var bundledScript = settings.debug ? 'src/project.dev.js' : 'src/project.js';
        if (jsList) {
            jsList = jsList.map(function (x) { return 'src/' + x; });
            jsList.push(bundledScript);
        }
        else {
            jsList = [bundledScript];
        }

        // anysdk scripts
        if (cc.sys.isNative && cc.sys.isMobile) {
//            jsList = jsList.concat(['src/anysdk/jsb_anysdk.js', 'src/anysdk/jsb_anysdk_constants.js']);
        }


        var option = {
            //width: width,
            //height: height,
            id: 'GameCanvas',
            scenes: settings.scenes,
            debugMode: settings.debug ? cc.DebugMode.INFO : cc.DebugMode.ERROR,
            showFPS: !false && settings.debug,
            frameRate: 30,
            jsList: jsList,
            groupList: settings.groupList,
            collisionMatrix: settings.collisionMatrix,
            renderMode: 0
        };

        window.installFiveSlots();
        cc.game.run(option, onStart);
        setInterval(function(){
          try { window.mountFiveSlots(); }
          catch(err) { cc.log("[FiveSlots] mount "+err); }
        },900);
    }

    if (window.jsb) {
        require('src/settings.js');
        require('src/jsb_polyfill.js');
        boot();
    }
    else if (false) {
        require(window._CCSettings.debug ? 'cocos2d-js.js' : 'cocos2d-js-min.js');
        var prevPipe = cc.loader.md5Pipe || cc.loader.assetLoader;
        cc.loader.insertPipeAfter(prevPipe, wxDownloader);
        boot();
    }
    else if (window.document) {
        var splash = document.getElementById('splash');
        splash.style.display = 'block';

        var cocos2d = document.createElement('script');
        cocos2d.async = true;
        cocos2d.src = window._CCSettings.debug ? 'cocos2d-js.js' : 'cocos2d-js-min.js';

        var engineLoaded = function () {
            document.body.removeChild(cocos2d);
            cocos2d.removeEventListener('load', engineLoaded, false);
            window.eruda && eruda.init() && eruda.get('console').config.set('displayUnenumerable', false);
            boot();
        };
        cocos2d.addEventListener('load', engineLoaded, false);
        document.body.appendChild(cocos2d);
    }

})();
