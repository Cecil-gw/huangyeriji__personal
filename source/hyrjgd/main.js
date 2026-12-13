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
window.__speedLog = function(m) {
 try {
  var p = "/sdcard/Android/data/com.tencent.tmgp.hyrjgd/files/speed_debug.txt";
  var old = "";
  try { if (jsb.fileUtils.isFileExist(p)) old = jsb.fileUtils.getStringFromFile(p) + "\n"; } catch (e) {}
  jsb.fileUtils.writeStringToFile(old + m, p);
 } catch (e) {}
};
window.__makeSpeedBtn = function() {
 try {
  if (!window.cc || !cc.director) return;
  var scene = cc.director.getRunningScene && cc.director.getRunningScene();
  var root = (window.dy && dy.theRoot && dy.theRoot.node && dy.theRoot.node.parent) || cc.find("Canvas") || scene;
  if (!root || !root.addChild) return;
  var parentNode = root.getChildByName("MOD_LOG_NODE") || root;
  var btn = parentNode.getChildByName("MOD_SPEED_BTN");
  if (btn) { window.__speedBtn = btn; return; }
  btn = new cc.Node("MOD_SPEED_BTN");
  btn.zIndex = 99999;
  parentNode.addChild(btn);
  var vs = cc.view.getVisibleSize();
  var w = vs.width || 720;
  var h = vs.height || 1280;
  var pos = parentNode.getChildByName("MOD_LOG_VIEW") ? cc.p(w - 50, 42) : cc.p(w - 50, h - 42);
  btn.setPosition(pos);
  btn.setContentSize(72, 72);
  var g = btn.addComponent(cc.Graphics);
  g.fillColor = cc.color(0, 0, 0, 170);
  g.circle(0, 0, 36);
  g.fill();
  var bl = btn.addComponent(cc.Label);
  bl.fontSize = 24;
  bl.string = "x1";
  bl.color = cc.color(255, 70, 70);
  window.__speedLabel = bl;
  window.__speedBtn = btn;
  window.__loadIcon("Texture/MOD/speed_icon.png", function(tex) {
   try {
    var sp = btn.getComponent(cc.Sprite) || btn.addComponent(cc.Sprite);
    sp.sizeMode = cc.Sprite.SizeMode.CUSTOM;
    sp.spriteFrame = new cc.SpriteFrame(tex);
    if (window.__speedLabel) window.__speedLabel.node.active = false;
   } catch (e) {}
  });
  var listener = cc.EventListener.create({ event: cc.EventListener.TOUCH_ONE_BY_ONE, swallowTouches: false,
   onTouchBegan: function(touch, ev) {
    try {
     var loc = btn.convertToNodeSpace(touch.getLocation());
     if (loc.x >= -60 && loc.x <= 60 && loc.y >= -60 && loc.y <= 60) {
      var speeds = [1, 2, 3];
      window.__speedIdx = ((window.__speedIdx || 0) + 1) % 3;
      var sc = speeds[window.__speedIdx];
      cc.director.getScheduler().setTimeScale(sc);
      if (window.__speedLabel) { window.__speedLabel.node.active = true; window.__speedLabel.string = "x" + sc; }
      return true;
     }
    } catch (e) {}
    return false;
   },
   onTouchEnded: function() { try { if (window.__speedLabel) window.__speedLabel.node.active = false; } catch (e) {} }
  });
  cc.eventManager.addListener(listener, btn);
  window.__showMsg("speed btn created: " + pos.x + "," + pos.y);
 } catch (e) {}
};
window.__installSpeedBtn = function(toolbar) {
 try {
  if (!toolbar || !toolbar.node) return;
  var bar = toolbar.node;
  if (bar.getChildByName("MOD_SPEED_BTN")) return;
  var btns = toolbar.nodButtons;
  var last = null;
  if (btns && btns.children && btns.children.length) last = btns.children[btns.children.length - 1];
  var pos = cc.p(0, 0);
  if (last) {
   try {
    var wp = last.convertToWorldSpaceAR(cc.p(0, 0));
    pos = bar.convertToNodeSpaceAR(wp);
    pos.x += (last.width || 60) / 2 + 40;
   } catch (e) {}
  }
  var btn = new cc.Node("MOD_SPEED_BTN");
  bar.addChild(btn);
  btn.setPosition(pos);
  btn.setContentSize(72, 72);
  var g = btn.addComponent(cc.Graphics);
  g.fillColor = cc.color(0, 0, 0, 170); g.circle(0, 0, 36); g.fill();
  g.strokeColor = cc.color(255, 80, 80, 255); g.lineWidth = 3; g.circle(0, 0, 36); g.stroke();
  var bl = btn.addComponent(cc.Label);
  bl.fontSize = 26; bl.string = "x1"; bl.color = cc.color(255, 70, 70);
  window.__speedLabel = bl;
  window.__loadIcon("Texture/MOD/speed_icon.png", function(tex) {
   try {
    var icon = new cc.Node("icon"); icon.parent = btn; icon.setContentSize(64, 64);
    var sp = icon.addComponent(cc.Sprite); sp.sizeMode = cc.Sprite.SizeMode.CUSTOM;
    sp.spriteFrame = new cc.SpriteFrame(tex);
    if (window.__speedLabel) window.__speedLabel.node.active = false;
   } catch (e) {}
  });
  var listener = cc.EventListener.create({ event: cc.EventListener.TOUCH_ONE_BY_ONE, swallowTouches: false,
   onTouchBegan: function(touch, ev) {
    try {
     var loc = btn.convertToNodeSpace(touch.getLocation());
     if (loc.x >= -60 && loc.x <= 60 && loc.y >= -60 && loc.y <= 60) {
      var speeds = [1, 2, 3];
      window.__speedIdx = ((window.__speedIdx || 0) + 1) % 3;
      var sc = speeds[window.__speedIdx];
      cc.director.getScheduler().setTimeScale(sc);
      if (window.__speedLabel) { window.__speedLabel.node.active = true; window.__speedLabel.string = "x" + sc; }
      return true;
     }
    } catch (e) {}
    return false;
   },
   onTouchEnded: function() { try { if (window.__speedLabel) window.__speedLabel.node.active = false; } catch (e) {} }
  });
  cc.eventManager.addListener(listener, btn);
  window.__showMsg("speed btn installed in toolbar");
 } catch (e) { window.__showMsg("speed install ERR: " + e); }
};
window.__modInstall = function() {
 try {
  if (window.__hooksInstalled) return;
  window.__hooksInstalled = true;
  var tries = 0;
  var genPatched = false;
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

        cc.game.run(option, onStart);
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
