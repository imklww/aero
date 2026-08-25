(function () {
  "use strict";

  var COMMON_ZH = {
    "Aero training prototype": "Aero 訓練原型",
    "Progress": "進度",
    "Mistakes": "錯誤",
    "Mission time": "任務時間",
    "Component hangar": "組件機庫",
    "Select a module": "選擇艙段",
    "Tap a module, then its matching socket—or drag it directly into position.": "點按艙段後再點按相符接口，或直接拖曳到正確位置。",
    "Docking guidance online · Drag map to move": "對接引導已啟用 · 拖曳地圖移動",
    "Fixed orbital perspective": "固定軌道視角",
    "Drag map to inspect": "拖曳地圖查看各區",
    "Reset map": "重設地圖",
    "Assembly map centered.": "組裝地圖已置中。",
    "Guide: on": "引導：開啟",
    "Guide: expert": "引導：專家",
    "Selected module": "已選艙段",
    "Approach vector ready": "進場路徑已就緒",
    "Assembly brief 01": "組裝簡報 01",
    "Reference mode: original spacecraft model": "參考模式：原始太空船模型",
    "The faint opening frame shows the exploded arrangement. Correct placements reveal aligned final-frame layers.": "淡色起始畫面顯示分解配置；正確放置後會顯示對齊的完成圖層。",
    "Station completion": "太空站完成度",
    "Current component": "目前組件",
    "Show hint": "顯示提示",
    "Reset": "重設",
    "Station assembled": "太空站已組裝",
    "Assemble again": "再次組裝",
    "1,000 pts": "1,000 分",
    "Guided mode shows connection paths, labels and the selected docking target.": "引導模式會顯示連接路徑、標籤及所選對接目標。",
    "Expert mode hides docking paths and unplaced port labels. Use Show hint if needed.": "專家模式會隱藏對接路徑及未放置接口標籤；需要時可使用「顯示提示」。",
    "No docking socket detected. Move the component closer to a labeled port.": "未偵測到對接接口，請把組件移近有標籤的接口。",
    "Select a component from the hangar before choosing a docking socket.": "選擇對接接口前，請先從機庫選擇組件。"
  };

  var SPACECRAFT = {
    iss: {
      static: {
        "ISS Assembly Lab": "國際太空站組裝實驗室",
        "Central core": "中央核心",
        "Nodes, laboratory and robotics hub": "節點、實驗艙與機械系統樞紐",
        "Port truss": "左舷桁架",
        "P-side structure and solar arrays": "左舷結構與太陽能板",
        "Starboard truss": "右舷桁架",
        "S-side structure and solar arrays": "右舷結構與太陽能板",
        "Russian segment": "俄羅斯艙段",
        "Zarya, Zvezda and docking modules": "曙光號、星辰號與對接艙",
        "International labs": "國際實驗艙",
        "Harmony, Columbus and Kibo": "和諧號、哥倫布號與希望號",
        "Build the ISS": "組裝國際太空站",
        "Place the central core first, then attach both trusses and orbital segments.": "先放置中央核心，再連接兩側桁架及軌道艙段。",
        "ISS Central Core": "國際太空站中央核心",
        "The central core joins Unity, Destiny, the central truss, robotics and major docking nodes.": "中央核心連接團結號、命運號、中央桁架、機械系統及主要對接節點。",
        "Port truss and arrays": "左舷桁架與太陽能板",
        "Starboard truss and arrays": "右舷桁架與太陽能板",
        "Russian orbital segment": "俄羅斯軌道艙段",
        "International laboratory segment": "國際實驗艙段",
        "All five sections are locked and the ISS is ready for orbital operations.": "五個部分已全部鎖定，國際太空站可進行軌道運作。"
      },
      parts: {
        central_core: {
          name: "中央核心",
          text: "中央核心結合團結號、命運號、中央桁架、機械系統及太空站主要連接節點。",
          hint: "先把中央核心放入中央接口；所有其他部分均透過它連接。"
        },
        port_truss: {
          name: "左舷桁架與太陽能板",
          text: "左舷桁架承載大型太陽能板、散熱器、後勤設備及配電硬件。",
          hint: "在此相機視角，把左舷桁架放到右下方的大型太陽能板目標。"
        },
        starboard_truss: {
          name: "右舷桁架與太陽能板",
          text: "右舷桁架以相配的太陽能板及艙外載荷完成太空站的發電骨架。",
          hint: "在此相機視角，把右舷桁架放到左上方的大型太陽能板目標。"
        },
        russian_segment: {
          name: "俄羅斯軌道艙段",
          text: "曙光號、星辰號及其對接艙提供推進、生命保障、導航及生活空間。",
          hint: "把俄羅斯艙段對接到中央核心正右方的橫向目標。"
        },
        international_labs: {
          name: "國際實驗艙段",
          text: "和諧號、哥倫布號與希望號增加實驗室、後勤空間及艙外實驗平台。",
          hint: "把國際實驗艙對接到中央核心正下方的目標。"
        }
      },
      messages: {
        core_before: "必須先安裝中央核心，才可安裝 {part}。",
        core_locked: "中央核心已鎖定，桁架及軌道艙段接口現已可用。",
        install_core_first: "請先安裝中央核心；它連接國際太空站所有其他部分。",
        initial: "先從連接太空站主要部分的中央核心開始。"
      }
    },
    tiangong: {
      static: {
        "Tiangong Assembly Lab": "天宮組裝實驗室",
        "Tianhe": "天和",
        "Core and control module": "核心及控制艙",
        "Wentian": "問天",
        "Laboratory module A": "實驗艙 A",
        "Mengtian": "夢天",
        "Laboratory module B": "實驗艙 B",
        "Tianzhou": "天舟",
        "Cargo and resupply craft": "貨運及補給太空船",
        "Shenzhou": "神舟",
        "Crew transport spacecraft": "載人運輸太空船",
        "Build Tiangong": "組裝天宮",
        "Place the core first, then complete the T-shaped research station.": "先放置核心艙，再完成 T 字形科研太空站。",
        "Tianhe Core Module": "天和核心艙",
        "Tianhe provides command, navigation, life support, power management and the central docking hub.": "天和提供指揮、導航、生命保障、電力管理及中央對接樞紐。",
        "Tianhe core": "天和核心",
        "Wentian port": "問天接口",
        "Mengtian port": "夢天接口",
        "Cargo port": "貨運接口",
        "Crew port": "載人接口",
        "Tianhe core module": "天和核心艙",
        "Wentian laboratory": "問天實驗艙",
        "Mengtian laboratory": "夢天實驗艙",
        "Tianzhou cargo craft": "天舟貨運太空船",
        "Shenzhou crew craft": "神舟載人太空船",
        "All five components are locked and Tiangong is ready for orbital operations.": "五個組件已全部鎖定，天宮可進行軌道運作。"
      },
      parts: {
        tianhe: {
          name: "天和核心艙",
          text: "天和提供指揮、導航、生命保障、電力管理及中央對接樞紐。",
          hint: "先把天和放入中央直立接口；所有其他組件均依靠它。"
        },
        wentian: {
          name: "問天實驗艙",
          text: "問天在太空站一側增加科研設施、太空人工作區及後備控制功能。",
          hint: "問天應鎖定於中央核心左側的實驗艙接口。"
        },
        mengtian: {
          name: "夢天實驗艙",
          text: "夢天支援微重力實驗，並完成太空站 T 字形配置的另一翼。",
          hint: "夢天應放在天和右側的實驗艙接口。"
        },
        tianzhou: {
          name: "天舟貨運太空船",
          text: "天舟運送食物、設備及推進劑，在載人輪替任務之間支援太空站。",
          hint: "天舟使用核心艙右上方的細小貨運接口。"
        },
        shenzhou: {
          name: "神舟載人太空船",
          text: "神舟運送太空人，對接期間亦作為他們的返回飛行器。",
          hint: "神舟使用核心艙左下方的載人接口。"
        }
      },
      messages: {
        core_before: "必須先安裝天和，才可安裝 {part}。",
        core_locked: "天和已鎖定，實驗艙及到訪太空船接口現已可用。",
        install_core_first: "請先安裝天和；它為所有其他組件提供對接樞紐。",
        initial: "先從控制整個太空站的天和核心艙開始。"
      }
    }
  };

  function interpolate(template, values) {
    return String(template || "").replace(/\{(\w+)\}/g, function (_match, key) {
      return values && Object.prototype.hasOwnProperty.call(values, key)
        ? values[key]
        : "{" + key + "}";
    });
  }

  function create(spacecraftId) {
    var config = SPACECRAFT[spacecraftId];
    var locale = "en";
    var textNodes = [];
    var attributes = [];
    var listeners = [];

    function isChinese() {
      return locale === "zh-Hant";
    }

    function translate(source) {
      if (!isChinese()) return source;
      return config.static[source] || COMMON_ZH[source] || source;
    }

    function capture() {
      var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      var node;
      while ((node = walker.nextNode())) {
        var parentName = node.parentElement && node.parentElement.tagName;
        if (parentName === "SCRIPT" || parentName === "STYLE") continue;
        var match = node.nodeValue.match(/^(\s*)(.*?)(\s*)$/s);
        if (match && match[2]) {
          textNodes.push({
            node: node,
            before: match[1],
            source: match[2],
            after: match[3]
          });
        }
      }
      document.querySelectorAll("[aria-label], [title]").forEach(function (element) {
        ["aria-label", "title"].forEach(function (name) {
          if (element.hasAttribute(name)) {
            attributes.push({
              element: element,
              name: name,
              source: element.getAttribute(name)
            });
          }
        });
      });
    }

    function apply() {
      document.documentElement.lang = isChinese() ? "zh-Hant" : "en";
      textNodes.forEach(function (item) {
        if (item.node.isConnected) {
          item.node.nodeValue = item.before + translate(item.source) + item.after;
        }
      });
      attributes.forEach(function (item) {
        if (item.element.isConnected) {
          item.element.setAttribute(item.name, translate(item.source));
        }
      });
      listeners.forEach(function (listener) { listener(); });
    }

    function setLocale(value) {
      locale = value === "zh-Hant" ? "zh-Hant" : "en";
      try {
        window.localStorage.setItem("aero-locale", locale);
      } catch (_error) {}
      apply();
    }

    function part(partId, field, fallback) {
      return isChinese()
        ? config.parts[partId] && config.parts[partId][field] || fallback
        : fallback;
    }

    function message(key, values, english) {
      if (!isChinese()) return interpolate(english, values);
      var commonMessages = {
        installed: "已安裝{part}",
        locked: "{part}已鎖定到正確對接位置。",
        wrong_port: "{part}與此接口不符，請檢查高亮形狀及標籤。",
        install: "安裝{part}",
        completion: "五個組件在 {time} 內鎖定，共有 {mistakes} 次錯誤。",
        points: "{score} 分"
      };
      return interpolate(
        config.messages[key] || commonMessages[key] || english,
        values
      );
    }

    try {
      locale = window.localStorage.getItem("aero-locale") === "zh-Hant"
        ? "zh-Hant"
        : "en";
    } catch (_error) {}

    window.addEventListener("message", function (event) {
      if (
        event.source === window.parent &&
        event.data &&
        event.data.type === "aero-set-locale"
      ) {
        setLocale(event.data.locale);
      }
    });

    return {
      apply: apply,
      capture: capture,
      isChinese: isChinese,
      message: message,
      onChange: function (listener) { listeners.push(listener); },
      part: part,
      setLocale: setLocale,
      translate: translate
    };
  }

  window.AeroAssemblyI18n = { create: create };
}());
