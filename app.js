/* =========================================================
   ROAM / 漫游 — Weekend, recomposed.
   Everything is local: no API, no network, no third-party code.
   ========================================================= */

(() => {
  'use strict';

  const STORE_KEY = 'roam-weekend-v1';
  const TRIP_ORDER = ['hangzhou', 'suzhou'];
  const MOODS = [
    { id: 'calm', label: '放松', icon: 'leaf' },
    { id: 'tired', label: '有点累', icon: 'battery' },
    { id: 'excited', label: '期待', icon: 'spark' },
    { id: 'quiet', label: '想静一静', icon: 'book' },
    { id: 'anxious', label: '有点赶', icon: 'pulse' }
  ];

  const SCENARIO_META = {
    rain: { title: '阵雨预警', icon: 'rain', desc: '30 分钟后 · 室内替换', short: '雨天', log: '触发阵雨预警 → 路线切换为室内备选' },
    soldOut: { title: '门票售罄', icon: 'ticket', desc: '游船时段 · 自动候补', short: '候补', log: '触发门票售罄 → 自动锁定候补班次' },
    delay: { title: '地铁延误', icon: 'train', desc: '1 号线 +18 分钟', short: '顺延', log: '触发地铁延误 → 改乘出租车并顺延 6 分钟' },
    tired: { title: '能量告急', icon: 'battery', desc: '午后减负 · 低强度', short: '低强度', log: '触发能量告急 → 下午转为低强度' }
  };

  const TAB_META = {
    discussions: { label: '讨论', icon: 'message' },
    resources: { label: '资料', icon: 'book' },
    experiments: { label: '实验', icon: 'flask' },
    outputs: { label: '成果', icon: 'folder' }
  };

  const TRIPS = {
    hangzhou: {
      id: 'hangzhou',
      city: '杭州',
      en: 'HANGZHOU',
      name: '西湖与龙井',
      meta: '一半湖光，一半茶香',
      days: 2,
      people: 2,
      sunday: '睡到自然醒 · 法喜寺 · 14:00 返程',
      timezone: 'Asia/Shanghai',
      weather: {
        label: '晴间多云',
        icon: 'partly',
        temp: 14,
        high: 17,
        low: 7,
        feels: 13,
        rainChance: 18,
        humidity: 58,
        wind: '东北风 2 级'
      },
      map: {
        water: [
          'M142 140C206 94 331 112 369 192c36 77-18 155-130 166-83 8-148-34-146-106 2-40 19-84 47-112Z',
          'M588 500c-22-43 22-82 68-107 45-25 108-18 144-55v162Z'
        ],
        parks: [
          'M414 174c58-52 136-29 198-44 68-16 147 31 147 128 0 107-76 168-172 180-98 13-170-49-192-121-18-56-7-108 19-143Z',
          'M44 74c46-40 110-28 143 8 33 36 7 87-49 97-60 10-104-24-111-60-4-20 2-32 17-45Z'
        ],
        roads: [
          'M0 402c160-28 300 18 420-18 130-37 250-1 380-45',
          'M392 86c30 90 8 160 40 240 22 56 8 116 20 174',
          'M86 462c60-70 150-78 230-60 90 20 170 60 250 40 70-18 150 0 220-20',
          'M520 80c-20 60 28 100 0 160-20 44-15 70 10 110'
        ],
        dashRoads: [
          'M96 330c80 24 140-10 210-42 70-32 150-52 220-22',
          'M260 440c30-50 70-70 130-62',
          'M580 120c40 30 44 80 30 120'
        ],
        labels: [
          { text: '西湖', x: 176, y: 316, kind: 'water' },
          { text: '北山街', x: 150, y: 108, kind: 'tiny' },
          { text: '龙井村', x: 390, y: 472, kind: 'tiny' },
          { text: '南山路', x: 560, y: 218, kind: 'tiny' },
          { text: '钱塘江', x: 700, y: 458, kind: 'water' }
        ]
      },
      base: ['walk', 'boat', 'lunch', 'tea', 'coffee'],
      rainAlt: { walk: 'museum', boat: 'workshop', tea: 'gallery' },
      stops: {
        walk: {
          title: '北山街 · 梧桐骑行',
          area: '北山街',
          category: 'outdoor',
          icon: 'bike',
          duration: 80,
          transit: 10,
          transitLabel: '步行',
          note: '沿湖慢骑，从北山街侧边进入，避开断桥主入口。',
          coords: [205, 196]
        },
        boat: {
          title: '西湖手划船',
          area: '湖滨码头',
          category: 'ticket',
          icon: 'boat',
          duration: 75,
          transit: 15,
          transitLabel: '步行',
          note: '2 人拼船，船夫讲解。10:30 班次比 11:30 少排 18 分钟。',
          coords: [286, 262],
          ticketId: 'boat',
          ticketName: '西湖手划船 · 双人票',
          orderId: 'O-2601'
        },
        lunch: {
          title: '龙井村午餐',
          area: '龙井村',
          category: 'food',
          icon: 'food',
          duration: 75,
          transit: 25,
          transitLabel: '打车',
          note: '靠窗位，龙井虾仁和片儿川；已和店家打过招呼。',
          coords: [358, 370],
          orderId: 'O-2602'
        },
        tea: {
          title: '龙井茶山体验',
          area: '龙井村',
          category: 'outdoor',
          icon: 'tea',
          duration: 90,
          transit: 25,
          transitLabel: '打车',
          note: '采茶 + 炒茶，走不动就换成茶馆慢坐。',
          coords: [405, 430],
          ticketId: 'tea',
          ticketName: '龙井茶山体验 · 双人票',
          orderId: 'O-2603'
        },
        coffee: {
          title: '南山路咖啡',
          area: '南山路',
          category: 'food',
          icon: 'coffee',
          duration: 90,
          transit: 0,
          transitLabel: '',
          note: '窗边看湖，等一场冬天的日落；这个时段特意空出来。',
          coords: [485, 284],
          earliest: 990
        },
        museum: {
          title: '中国丝绸博物馆',
          area: '玉皇山路',
          category: 'indoor',
          icon: 'museum',
          duration: 80,
          transit: 15,
          transitLabel: '打车',
          note: '先看常设展，室内暖气充足，免费预约。',
          coords: [560, 380],
          ticketId: 'museum',
          ticketName: '中国丝绸博物馆 · 免费预约',
          orderId: 'O-2604',
          earliest: 570,
          changeTag: '雨天备选'
        },
        workshop: {
          title: '丝绸手作 · 双人体验',
          area: '中国丝绸博物馆',
          category: 'indoor',
          icon: 'art',
          duration: 90,
          transit: 15,
          transitLabel: '步行',
          note: '把游船换成手作，作品可以带走；雨天备选。',
          coords: [575, 380],
          ticketId: 'workshop',
          ticketName: '丝绸手作 · 双人票',
          orderId: 'O-2605',
          changeTag: '雨天备选'
        },
        gallery: {
          title: '浙江美术馆',
          area: '南山路',
          category: 'indoor',
          icon: 'art',
          duration: 80,
          transit: 47,
          transitLabel: '打车',
          note: '免费预约，只看两个厅，给晚上留力气。',
          coords: [520, 260],
          ticketId: 'gallery',
          ticketName: '浙江美术馆 · 免费预约',
          orderId: 'O-2606',
          changeTag: '雨天备选'
        },
        rest: {
          title: '湖畔书房 · 慢坐',
          area: '南山路',
          category: 'indoor',
          icon: 'rest',
          duration: 80,
          transit: 20,
          transitLabel: '打车',
          note: '不赶景点，窗边喝茶、充电，等体力回来。',
          coords: [455, 320],
          changeTag: '低强度'
        },
        restRain: {
          title: '南山路书房 · 静一静',
          area: '南山路',
          category: 'indoor',
          icon: 'rest',
          duration: 70,
          transit: 30,
          transitLabel: '打车',
          note: '把美术馆换成阅读和热茶，今天不硬撑。',
          coords: [480, 300],
          changeTag: '低强度'
        },
        boatAlt: {
          title: '西湖摇橹船 · 候补班次',
          area: '湖滨码头',
          category: 'ticket',
          icon: 'boat',
          duration: 70,
          transit: 15,
          transitLabel: '步行',
          note: '10:30 售罄，已锁定 11:20 的小船，避开旅行团主时段。',
          coords: [305, 276],
          ticketId: 'boat',
          ticketName: '西湖摇橹船 · 候补双人票',
          orderId: 'O-2601',
          earliest: 680,
          changeTag: '候补已锁定'
        },
        workshopAlt: {
          title: '南宋官窑 · 手作候补',
          area: '南宋官窑博物馆',
          category: 'indoor',
          icon: 'art',
          duration: 90,
          transit: 15,
          transitLabel: '打车',
          note: '丝绸手作售罄，改订同价位的官窑手作加场。',
          coords: [540, 330],
          ticketId: 'workshop',
          ticketName: '南宋官窑手作 · 候补双人票',
          orderId: 'O-2605',
          earliest: 680,
          changeTag: '候补已锁定'
        }
      },
      tickets: {
        boat: { type: '双人票', code: 'HZ-BOAT-2601', orderId: 'O-2601', price: 136, qty: 2, icon: 'boat', name: '西湖手划船 · 双人票', status: '已出票' },
        tea: { type: '双人票', code: 'HZ-TEA-2603', orderId: 'O-2603', price: 256, qty: 2, icon: 'tea', name: '龙井茶山体验 · 双人票', status: '已确认' },
        museum: { type: '免费预约', code: 'HZ-MUS-2604', orderId: 'O-2604', price: 0, qty: 2, icon: 'museum', name: '中国丝绸博物馆 · 免费预约', status: '预约成功' },
        workshop: { type: '双人体验', code: 'HZ-SILK-2605', orderId: 'O-2605', price: 176, qty: 2, icon: 'art', name: '丝绸手作 · 双人票', status: '已确认' },
        gallery: { type: '免费预约', code: 'HZ-ART-2606', orderId: 'O-2606', price: 0, qty: 2, icon: 'art', name: '浙江美术馆 · 免费预约', status: '预约成功' }
      },
      orders: {
        'O-2601': { product: '西湖手划船 · 双人票', amount: 136, status: '已出票', icon: 'boat' },
        'O-2602': { product: '龙井村午餐 · 双人靠窗位', amount: 168, status: '已订座', icon: 'food' },
        'O-2603': { product: '龙井茶山体验 · 双人票', amount: 256, status: '已确认', icon: 'tea' },
        'O-2604': { product: '中国丝绸博物馆 · 免费预约', amount: 0, status: '预约成功', icon: 'museum' },
        'O-2605': { product: '丝绸手作 · 双人票', amount: 176, status: '已确认', icon: 'art' },
        'O-2606': { product: '浙江美术馆 · 免费预约', amount: 0, status: '预约成功', icon: 'art' },
        'O-2607': { product: '出租车补差 · 地铁延误改道', amount: 28, status: '已支付', icon: 'train' }
      },
      baseOrderIds: ['O-2601', 'O-2602', 'O-2603'],
      taxiOrderId: 'O-2607'
    },
    suzhou: {
      id: 'suzhou',
      city: '苏州',
      en: 'SUZHOU',
      name: '园林与平江',
      meta: '把脚步放慢，园林才会打开',
      days: 2,
      people: 2,
      sunday: '睡到自然醒 · 平江路早茶 · 14:00 返程',
      timezone: 'Asia/Shanghai',
      weather: {
        label: '多云转晴',
        icon: 'partly',
        temp: 12,
        high: 15,
        low: 5,
        feels: 11,
        rainChance: 22,
        humidity: 62,
        wind: '东南风 2 级'
      },
      map: {
        water: [
          'M276 78C292 160 268 230 286 308c14 64-8 132 6 192h58c-12-62 10-120-6-190-18-72 4-152-14-232Z',
          'M70 296c90-16 150 14 212 4 80-14 176 8 276-10 86-16 172 2 242-16v60c-76 18-150-2-238 14-104 20-192-4-278 4-74 6-134-14-214-2Z',
          'M600 122c60-30 146-6 172 60 24 70-30 132-98 122-72-10-114-70-100-128 6-25 13-40 26-54Z'
        ],
        parks: [
          'M362 110c60-40 140-15 186 14 42 26 56 78 35 123-21 45-69 73-126 64-58-9-105-55-109-107-3-37 2-73 14-94Z',
          'M70 380c48-28 114-15 149 20 36 35 15 80-32 88-52 8-103-27-121-65-6-20-6-33 4-43Z'
        ],
        roads: [
          'M0 366c120-26 236 12 348-6 92-15 188 8 292-6 90-12 150 8 160 16',
          'M210 80c-18 80 18 150 0 232-16 72 6 122 6 188',
          'M90 430c68-38 132-20 204 12 78 34 154 44 232 8 60-28 148-10 274-2'
        ],
        dashRoads: [
          'M404 92c-24 52 16 90-8 142-18 40-8 70 8 100',
          'M470 370c42-30 90-26 132-56 30-22 24-62 10-82'
        ],
        labels: [
          { text: '山塘河', x: 296, y: 120, kind: 'water' },
          { text: '平江路', x: 380, y: 284, kind: 'tiny' },
          { text: '金鸡湖', x: 702, y: 216, kind: 'water' },
          { text: '网师园', x: 476, y: 438, kind: 'tiny' },
          { text: '苏州博物馆', x: 354, y: 152, kind: 'tiny' }
        ]
      },
      base: ['walk', 'boat', 'lunch', 'tea', 'coffee'],
      rainAlt: { walk: 'museum', boat: 'workshop', tea: 'gallery' },
      stops: {
        walk: {
          title: '平江路 · 巷弄慢走',
          area: '平江路',
          category: 'outdoor',
          icon: 'walk',
          duration: 70,
          transit: 20,
          transitLabel: '步行',
          note: '从青石路侧边进入，先不听主街的网红店，只留一段评弹和河水声。',
          coords: [310, 250]
        },
        boat: {
          title: '山塘河游船',
          area: '山塘街',
          category: 'ticket',
          icon: 'boat',
          duration: 70,
          transit: 15,
          transitLabel: '步行',
          note: '选靠窗位，清晨的桥和船都少，适合把心放慢。',
          coords: [230, 185],
          ticketId: 'boat',
          ticketName: '山塘河游船 · 双人票',
          orderId: 'O-3101'
        },
        lunch: {
          title: '得月楼 · 苏帮菜',
          area: '观前街',
          category: 'food',
          icon: 'food',
          duration: 80,
          transit: 20,
          transitLabel: '打车',
          note: '两人靠窗位，松鼠鳜鱼和响油鳝糊；提前留好位置。',
          coords: [300, 330],
          orderId: 'O-3102'
        },
        tea: {
          title: '网师园 · 评弹雅集',
          area: '网师园',
          category: 'ticket',
          icon: 'tea',
          duration: 90,
          transit: 30,
          transitLabel: '打车',
          note: '只听一折，不赶全场；坐后排，更松弛。',
          coords: [430, 390],
          ticketId: 'tea',
          ticketName: '网师园 · 评弹雅集双人票',
          orderId: 'O-3103'
        },
        coffee: {
          title: '金鸡湖 · 日落咖啡',
          area: '金鸡湖',
          category: 'food',
          icon: 'coffee',
          duration: 90,
          transit: 0,
          transitLabel: '',
          note: '从老城打车到湖边，留 55 分钟慢慢等一场日落。',
          coords: [610, 280],
          earliest: 990
        },
        museum: {
          title: '苏州博物馆',
          area: '东北街',
          category: 'indoor',
          icon: 'museum',
          duration: 80,
          transit: 15,
          transitLabel: '步行',
          note: '免费预约，先看建筑再进馆；雨天最好的留白。',
          coords: [370, 190],
          ticketId: 'museum',
          ticketName: '苏州博物馆 · 免费预约',
          orderId: 'O-3104',
          earliest: 570,
          changeTag: '雨天备选'
        },
        workshop: {
          title: '苏扇手作 · 双人体验',
          area: '苏州博物馆',
          category: 'indoor',
          icon: 'art',
          duration: 90,
          transit: 20,
          transitLabel: '步行',
          note: '把游船换成一把亲手做的苏扇，安安静静坐一会儿。',
          coords: [390, 205],
          ticketId: 'workshop',
          ticketName: '苏扇手作 · 双人体验',
          orderId: 'O-3105',
          changeTag: '雨天备选'
        },
        gallery: {
          title: '苏州美术馆',
          area: '观前街',
          category: 'indoor',
          icon: 'art',
          duration: 80,
          transit: 49,
          transitLabel: '打车',
          note: '免费预约，只看一层新展，给晚上留点力气。',
          coords: [520, 340],
          ticketId: 'gallery',
          ticketName: '苏州美术馆 · 免费预约',
          orderId: 'O-3106',
          changeTag: '雨天备选'
        },
        rest: {
          title: '平江路书房 · 慢坐',
          area: '平江路',
          category: 'indoor',
          icon: 'rest',
          duration: 80,
          transit: 20,
          transitLabel: '打车',
          note: '窗边喝茶，翻两页书，把下午还给自己。',
          coords: [330, 290],
          changeTag: '低强度'
        },
        restRain: {
          title: '金鸡湖书房 · 静一静',
          area: '金鸡湖',
          category: 'indoor',
          icon: 'rest',
          duration: 70,
          transit: 30,
          transitLabel: '打车',
          note: '把美术馆换成阅读和热茶，湖边也能听雨。',
          coords: [560, 300],
          changeTag: '低强度'
        },
        boatAlt: {
          title: '山塘河摇橹船 · 候补班次',
          area: '山塘街',
          category: 'ticket',
          icon: 'boat',
          duration: 70,
          transit: 15,
          transitLabel: '步行',
          note: '10:30 售罄，已锁定 11:20 的摇橹船。',
          coords: [250, 195],
          ticketId: 'boat',
          ticketName: '山塘河摇橹船 · 候补双人票',
          orderId: 'O-3101',
          earliest: 680,
          changeTag: '候补已锁定'
        },
        workshopAlt: {
          title: '缂丝手作 · 候补加场',
          area: '苏州博物馆',
          category: 'indoor',
          icon: 'art',
          duration: 90,
          transit: 20,
          transitLabel: '打车',
          note: '苏扇手作售罄，改订同价位的缂丝加场。',
          coords: [420, 210],
          ticketId: 'workshop',
          ticketName: '缂丝手作 · 候补双人票',
          orderId: 'O-3105',
          earliest: 680,
          changeTag: '候补已锁定'
        }
      },
      tickets: {
        boat: { type: '双人票', code: 'SZ-BOAT-3101', orderId: 'O-3101', price: 120, qty: 2, icon: 'boat', name: '山塘河游船 · 双人票', status: '已出票' },
        tea: { type: '双人票', code: 'SZ-TEA-3103', orderId: 'O-3103', price: 176, qty: 2, icon: 'tea', name: '网师园 · 评弹雅集双人票', status: '已确认' },
        museum: { type: '免费预约', code: 'SZ-MUS-3104', orderId: 'O-3104', price: 0, qty: 2, icon: 'museum', name: '苏州博物馆 · 免费预约', status: '预约成功' },
        workshop: { type: '双人体验', code: 'SZ-FAN-3105', orderId: 'O-3105', price: 176, qty: 2, icon: 'art', name: '苏扇手作 · 双人体验', status: '已确认' },
        gallery: { type: '免费预约', code: 'SZ-ART-3106', orderId: 'O-3106', price: 0, qty: 2, icon: 'art', name: '苏州美术馆 · 免费预约', status: '预约成功' }
      },
      orders: {
        'O-3101': { product: '山塘河游船 · 双人票', amount: 120, status: '已出票', icon: 'boat' },
        'O-3102': { product: '得月楼午餐 · 双人靠窗位', amount: 158, status: '已订座', icon: 'food' },
        'O-3103': { product: '网师园 · 评弹雅集双人票', amount: 176, status: '已确认', icon: 'tea' },
        'O-3104': { product: '苏州博物馆 · 免费预约', amount: 0, status: '预约成功', icon: 'museum' },
        'O-3105': { product: '苏扇手作 · 双人体验', amount: 176, status: '已确认', icon: 'art' },
        'O-3106': { product: '苏州美术馆 · 免费预约', amount: 0, status: '预约成功', icon: 'art' },
        'O-3107': { product: '出租车补差 · 地铁延误改道', amount: 26, status: '已支付', icon: 'train' }
      },
      baseOrderIds: ['O-3101', 'O-3102', 'O-3103'],
      taxiOrderId: 'O-3107'
    }
  };

  const DEFAULT_PROJECT = {
    name: '周末漫游志',
    issue: 'Vol.03',
    goal: '做一份会随天气和体力改道的城市漫步手册：先让人舒服，再让路线完整。',
    team: ['LX', 'AC', 'MO', '我'],
    discussions: [
      {
        id: 'd1',
        initials: 'LX',
        author: '林夏',
        time: '昨天 21:14',
        text: '雨天到底先保游船，还是先保茶山？我倾向把室内馆前置，别让下午被雨追着跑。',
        tags: ['路线', '雨天'],
        links: ['资料 · 西湖周末客流提示', '实验 · EXP-02']
      },
      {
        id: 'd2',
        initials: 'AC',
        author: '阿澈',
        time: '今天 09:02',
        text: '游船上午排队短，但一旦下雨退改最麻烦。建议做成一键切换的两套路线。',
        tags: ['动态方案'],
        links: ['成果 · 路线卡片 v0.3']
      },
      {
        id: 'd3',
        initials: 'MO',
        author: 'Momo',
        time: '今天 10:38',
        text: '我把“室内备选”加进实验记录 B。周三实测，14:30 的光线和人流都最舒服。',
        tags: ['实验'],
        links: ['讨论 · 雨天到底先保谁？', '成果 · 雨天备选清单']
      },
      {
        id: 'd4',
        initials: '我',
        author: '你',
        time: '刚刚',
        text: '那就把咖啡放到 16:30，给下午留一段真正不赶路的空白。',
        tags: ['节奏'],
        links: ['实验 · EXP-02']
      }
    ],
    resources: [
      {
        id: 'r1',
        title: '西湖景区周末客流提示',
        source: '杭州文旅 · 演示资料',
        type: '公告',
        note: '10:00–11:30 湖滨码头最拥挤，建议提前或错峰。',
        tags: ['客流', '票务'],
        links: ['讨论 · 雨天到底先保谁？'],
        tracked: false
      },
      {
        id: 'r2',
        title: '龙井村茶事活动日历',
        source: '西湖风景名胜区 · 演示资料',
        type: '日历',
        note: '周末采茶体验需提前一天预约；雨天可改室内炒茶。',
        tags: ['体验', '雨天'],
        links: ['实验 · EXP-01'],
        tracked: false
      },
      {
        id: 'r3',
        title: '中国丝绸博物馆手作课余位',
        source: '馆方公告 · 演示资料',
        type: '预约',
        note: '雨天加场 11:05 / 14:30 仍有 2 个双人位。',
        tags: ['室内', '备选'],
        links: ['成果 · 雨天备选清单'],
        tracked: false
      },
      {
        id: 'r4',
        title: '低数据模式下的地图可读性测试',
        source: '项目实验 · 演示资料',
        type: '实验记录',
        note: '示意地图 18KB，离线可读；路线数据完全本地。',
        tags: ['网络', '设备'],
        links: ['实验 · EXP-03'],
        tracked: false
      }
    ],
    experiments: [
      {
        id: 'e1',
        code: 'EXP-01',
        title: '游船放在上午，排队会少多少？',
        status: '已验证',
        statusClass: '',
        finding: '10:30 班次比 11:30 少等 18 分钟；但雨天退改成本最高。',
        time: '12/23',
        tags: ['票务', '时刻'],
        links: ['成果 · 路线卡片 v0.3']
      },
      {
        id: 'e2',
        code: 'EXP-02',
        title: '16:30 的咖啡，会不会让一天更完整？',
        status: '验证中',
        statusClass: 'is-progress',
        finding: '3 次样本里，留白 55 分钟后停留时长增加 22%。',
        time: '12/25',
        tags: ['节奏', '主观'],
        links: ['讨论 · 雨天到底先保谁？']
      },
      {
        id: 'e3',
        code: 'EXP-03',
        title: '低数据模式下的地图还能用吗？',
        status: '已验证',
        statusClass: '',
        finding: '示意图 18KB，离线可读；路线数据完全本地。',
        time: '12/25',
        tags: ['网络', '设备'],
        links: ['资料 · 低数据模式下的地图可读性测试']
      }
    ],
    outputs: [
      {
        id: 'o1',
        title: '路线卡片 v0.3',
        type: 'PDF',
        status: '已归档',
        statusClass: '',
        note: '覆盖杭州 / 苏州两条周末线，含 2 套室内备选。',
        date: '12/24',
        tags: ['路线'],
        links: ['实验 · EXP-01']
      },
      {
        id: 'o2',
        title: '雨天备选清单',
        type: '笔记',
        status: '待更新',
        statusClass: 'is-progress',
        note: '与本周雨情预案联动，等待丝绸手作课确认。',
        date: '12/25',
        tags: ['天气', '备选'],
        links: ['资料 · 中国丝绸博物馆手作课余位']
      }
    ],
    trackerQueue: [
      {
        title: '周末景区预约余量速报',
        source: '本地文旅 · 演示追踪',
        type: '预约',
        note: '自动匹配「免费预约」票种，已并入资料库。',
        tags: ['票务', '预约']
      },
      {
        title: '冷空气到访时的室内备选',
        source: '城市漫步编辑部 · 演示追踪',
        type: '专题',
        note: '与「阵雨」变量关联，补充 3 个室内停留点。',
        tags: ['天气', '室内']
      },
      {
        title: '咖啡馆 16:30 后的安静指数',
        source: '实地观察 · 演示追踪',
        type: '实验',
        note: '与「留白」偏好相关，可并入实验 EXP-04。',
        tags: ['主观', '留白']
      },
      {
        title: '短途高铁周末票价观察',
        source: '出行数据 · 演示追踪',
        type: '价格',
        note: '与返程时间关联；当前仅作为下周计划线索。',
        tags: ['交通', '返程']
      }
    ],
    trackerIndex: 0,
    autoTrack: true,
    lastTracked: null
  };

  const DEFAULT_WELLBEING = {
    mood: 'tired',
    energy: 48,
    crowd: 38,
    history: [
      { time: '09:10', energy: 78, crowd: 55, mood: 'excited', label: '期待' },
      { time: '11:20', energy: 65, crowd: 46, mood: 'calm', label: '放松' },
      { time: '13:05', energy: 48, crowd: 38, mood: 'tired', label: '有点累' }
    ],
    behaviorLog: [
      { time: '09:02', kind: 'auto', text: '检查天气和第一站余票，确认预约时段' },
      { time: '10:26', kind: 'auto', text: '在地图上查看了上午的步行路线' },
      { time: '12:48', kind: 'choice', text: '午餐后选择「慢一点」，跳过沿途商店' },
      { time: '13:05', kind: 'choice', text: '记录状态：有点累 · 能量 48%' }
    ]
  };

  const LOCAL_PACKS = {
    london: {
      id: 'london',
      short: 'LON',
      name: '伦敦',
      nativeName: 'London',
      langLabel: 'English (UK)',
      lang: 'en-GB',
      timezone: 'Europe/London',
      currency: '£ GBP',
      dateFormat: 'DD/MM/YYYY',
      phraseRate: 0.88,
      greeting: { morning: 'Good morning', afternoon: 'Good afternoon', evening: 'Good evening' },
      phrases: [
        { context: '点咖啡', text: 'Could I get a flat white, please?', translation: '可以来一杯馥芮白吗？' },
        { context: '没听清', text: 'Sorry, could you say that again?', translation: '抱歉，能再说一遍吗？' },
        { context: '课堂提问', text: 'Does this count towards the coursework?', translation: '这算进课程作业吗？' },
        { context: '图书馆', text: 'Is this seat taken?', translation: '这个座位有人吗？' }
      ],
      course: {
        label: 'Michaelmas Term · Week 8',
        heading: '课表跟着当地的节奏走。',
        rows: [
          { weekday: 1, day: 'MON', time: '09:00', name: 'Foundations of Social Science', format: 'Lecture' },
          { weekday: 2, day: 'TUE', time: '14:00', name: 'Research Methods', format: 'Seminar' },
          { weekday: 3, day: 'WED', time: '10:00', name: 'Academic English', format: 'Tutorial' },
          { weekday: 4, day: 'THU', time: '11:00', name: 'Data Lab', format: 'Lab' }
        ],
        assessment: 'Formative essay · 15% seminar participation',
        note: '先读 reading list，再带 2 个问题去 office hours。当地课堂更重视你如何论证，而不只是答案。'
      },
      wifi: 'eduroam',
      apps: ['Moodle', 'Teams', 'Citymapper']
    },
    tokyo: {
      id: 'tokyo',
      short: 'TYO',
      name: '东京',
      nativeName: '東京',
      langLabel: '日本語',
      lang: 'ja-JP',
      timezone: 'Asia/Tokyo',
      currency: '¥ JPY',
      dateFormat: 'YYYY/MM/DD',
      phraseRate: 0.82,
      greeting: { morning: 'おはようございます', afternoon: 'こんにちは', evening: 'こんばんは' },
      phrases: [
        { context: '问路', text: 'この電車は渋谷に行きますか？', roman: 'Kono densha wa Shibuya ni ikimasu ka?', translation: '这趟车去涩谷吗？' },
        { context: '没听清', text: 'すみません、もう一度お願いします。', roman: 'Sumimasen, mō ichido onegaishimasu.', translation: '不好意思，请再说一遍。' },
        { context: '课堂提问', text: 'この授業のレポートはいつまでですか？', roman: 'Kono jugyō no repōto wa itsu made desu ka?', translation: '这门课的报告截止到什么时候？' },
        { context: '便利店', text: '水を一つください。', roman: 'Mizu o hitotsu kudasai.', translation: '请给我一瓶水。' }
      ],
      course: {
        label: '後期 · 第8週',
        heading: '先跟上课堂的呼吸。',
        rows: [
          { weekday: 1, day: '月', time: '09:00', name: '社会学概論', format: '講義' },
          { weekday: 2, day: '火', time: '14:00', name: '研究法ゼミ', format: 'ゼミ' },
          { weekday: 3, day: '水', time: '10:00', name: '日本語表現', format: '演習' },
          { weekday: 4, day: '木', time: '13:00', name: 'データ分析', format: '実験' }
        ],
        assessment: '出席 20% · レポート 50% · 発表 30%',
        note: '课前先看 Moodle；ゼミ需要准备 1 分钟发言。讨论前先用一句话确认问题，再给观点。'
      },
      wifi: 'eduroam',
      apps: ['Moodle', 'LINE', 'Yahoo!乗換案内']
    },
    singapore: {
      id: 'singapore',
      short: 'SIN',
      name: '新加坡',
      nativeName: 'Singapore',
      langLabel: 'English (SG)',
      lang: 'en-SG',
      timezone: 'Asia/Singapore',
      currency: 'S$ SGD',
      dateFormat: 'DD/MM/YYYY',
      phraseRate: 0.9,
      greeting: { morning: 'Good morning', afternoon: 'Good afternoon', evening: 'Good evening' },
      phrases: [
        { context: '咖啡店', text: 'Can I get a kopi peng, please?', translation: '请来一杯冰咖啡。' },
        { context: '没听清', text: 'Sorry, can you repeat that?', translation: '抱歉，能再说一遍吗？' },
        { context: '课堂提问', text: 'Is this graded?', translation: '这个计分吗？' },
        { context: '结账', text: 'Can I tap to pay?', translation: '可以感应支付吗？' }
      ],
      course: {
        label: 'Semester 1 · Week 8',
        heading: '让小组节奏先对齐。',
        rows: [
          { weekday: 1, day: 'MON', time: '09:00', name: 'Foundations of Social Science', format: 'Lecture' },
          { weekday: 2, day: 'TUE', time: '13:00', name: 'Research Methods', format: 'Tutorial' },
          { weekday: 3, day: 'WED', time: '10:00', name: 'Academic Communication', format: 'Workshop' },
          { weekday: 4, day: 'THU', time: '14:00', name: 'Data Lab', format: 'Lab' }
        ],
        assessment: 'Continuous assessment · 30% group project · 50% final',
        note: 'Tutorial 前先交讨论帖；小组作业把分工和版本留痕，方便复盘。'
      },
      wifi: 'eduroam',
      apps: ['Canvas', 'Telegram', 'Grab']
    }
  };

  /* ---------------------------------------------------------
     Small utilities
     --------------------------------------------------------- */

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function clamp(value, min, max) {
    return Math.min(Math.max(value, min), max);
  }

  function escapeHTML(value) {
    return String(value ?? '').replace(/[&<>"']/g, (char) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    }[char]));
  }

  function icon(name, className = '') {
    return `<svg class="icon ${className}" aria-hidden="true" focusable="false"><use href="#i-${name}"></use></svg>`;
  }

  function setText(selector, value) {
    const node = $(selector);
    if (node) node.textContent = value;
  }

  function pad2(value) {
    return String(value).padStart(2, '0');
  }

  function uid(prefix) {
    return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  }

  function nowClock(date = new Date()) {
    return `${pad2(date.getHours())}:${pad2(date.getMinutes())}`;
  }

  function monthDay(date = new Date()) {
    return `${pad2(date.getMonth() + 1)}/${pad2(date.getDate())}`;
  }

  function weekdayCN(date) {
    return ['周日', '周一', '周二', '周三', '周四', '周五', '周六'][date.getDay()];
  }

  function formatClock(minutes) {
    const total = ((Math.round(minutes) % 1440) + 1440) % 1440;
    return `${pad2(Math.floor(total / 60))}:${pad2(total % 60)}`;
  }

  function toMinutes(clock) {
    const [hour, minute] = String(clock).split(':').map(Number);
    return hour * 60 + minute;
  }

  function formatDuration(minutes) {
    if (!minutes) return '0 分钟';
    const hours = Math.floor(minutes / 60);
    const rest = minutes % 60;
    if (hours && rest) return `${hours} 小时 ${rest} 分`;
    if (hours) return `${hours} 小时`;
    return `${rest} 分钟`;
  }

  function formatMoney(amount) {
    return `¥${Number(amount || 0).toLocaleString('zh-CN')}`;
  }

  function getWeekendRange() {
    const now = new Date();
    const day = now.getDay();
    const saturday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    if (day === 0) {
      saturday.setDate(saturday.getDate() - 1);
    } else if (day >= 1 && day <= 5) {
      saturday.setDate(saturday.getDate() + (6 - day));
    }
    const sunday = new Date(saturday);
    sunday.setDate(saturday.getDate() + 1);
    return { start: saturday, end: sunday };
  }

  function getWeekendLabel(range) {
    const { start, end } = range;
    if (start.getMonth() === end.getMonth()) {
      return `${start.getMonth() + 1}月${start.getDate()}–${end.getDate()}日`;
    }
    return `${start.getMonth() + 1}月${start.getDate()}日–${end.getMonth() + 1}月${end.getDate()}日`;
  }

  function getDotRange(range) {
    const { start, end } = range;
    return `${pad2(start.getMonth() + 1)}.${pad2(start.getDate())} — ${pad2(end.getMonth() + 1)}.${pad2(end.getDate())}`;
  }

  function prefersReducedMotion() {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function hashString(text) {
    let hash = 0;
    for (let i = 0; i < text.length; i += 1) {
      hash = ((hash << 5) - hash + text.charCodeAt(i)) | 0;
    }
    return hash;
  }

  function barcode(code) {
    let hash = Math.abs(hashString(code));
    let bars = '';
    for (let i = 0; i < 30; i += 1) {
      hash = (hash * 1103515245 + 12345) & 0x7fffffff;
      const width = 1 + (hash % 3);
      const height = 58 + (hash % 43);
      bars += `<i style="width:${width}px;height:${height}%"></i>`;
    }
    return `<span class="ticket-barcode" aria-hidden="true">${bars}</span>`;
  }

  function smoothPath(points) {
    if (!points || points.length < 2) return '';
    let path = `M${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
    for (let i = 0; i < points.length - 1; i += 1) {
      const p0 = points[i - 1] || points[i];
      const p1 = points[i];
      const p2 = points[i + 1];
      const p3 = points[i + 2] || p2;
      const cp1x = p1.x + (p2.x - p0.x) / 6;
      const cp1y = p1.y + (p2.y - p0.y) / 6;
      const cp2x = p2.x - (p3.x - p1.x) / 6;
      const cp2y = p2.y - (p3.y - p1.y) / 6;
      path += ` C${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
    }
    return path;
  }

  function getLocalParts(timezone) {
    const now = new Date();
    let local;
    try {
      local = new Intl.DateTimeFormat('en-GB', {
        timeZone: timezone,
        hour: '2-digit',
        minute: '2-digit',
        hourCycle: 'h23'
      }).formatToParts(now);
    } catch (error) {
      local = new Intl.DateTimeFormat('en-GB', {
        hour: '2-digit',
        minute: '2-digit',
        hourCycle: 'h23'
      }).formatToParts(now);
    }

    const pieces = {};
    local.forEach((part) => {
      pieces[part.type] = part.value;
    });

    let weekday = now.getDay();
    try {
      const short = new Intl.DateTimeFormat('en-US', { timeZone: timezone, weekday: 'short' }).format(now);
      weekday = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }[short] ?? weekday;
    } catch (error) {
      weekday = now.getDay();
    }

    const hour = Number(pieces.hour || now.getHours());
    const minute = Number(pieces.minute || now.getMinutes());
    return {
      clock: `${pad2(hour)}:${pad2(minute)}`,
      hour,
      minute,
      weekday
    };
  }

  function isSmallScreen() {
    return window.innerWidth <= 720;
  }

  /* ---------------------------------------------------------
     State + storage
     --------------------------------------------------------- */

  function readStore() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch (error) {
      return {};
    }
  }

  function getConnectionInfo() {
    const connection = navigator.connection || navigator.webkitConnection || navigator.mozConnection;
    return {
      online: navigator.onLine,
      effectiveType: connection && connection.effectiveType ? connection.effectiveType : '',
      downlink: connection && typeof connection.downlink === 'number' ? connection.downlink : null,
      saveData: !!(connection && connection.saveData)
    };
  }

  function hydrateProject(saved) {
    const base = clone(DEFAULT_PROJECT);
    if (!saved || typeof saved !== 'object') return base;
    const merged = { ...base, ...saved };
    ['discussions', 'resources', 'experiments', 'outputs', 'trackerQueue'].forEach((key) => {
      if (!Array.isArray(merged[key])) merged[key] = base[key];
    });
    merged.trackerIndex = Number.isFinite(Number(saved.trackerIndex))
      ? clamp(Number(saved.trackerIndex), 0, merged.trackerQueue.length)
      : 0;
    merged.autoTrack = typeof saved.autoTrack === 'boolean' ? saved.autoTrack : true;
    merged.lastTracked = saved.lastTracked && typeof saved.lastTracked === 'object' ? saved.lastTracked : null;
    return merged;
  }

  function hydrateWellbeing(saved) {
    const base = clone(DEFAULT_WELLBEING);
    if (!saved || typeof saved !== 'object') return base;
    const history = Array.isArray(saved.history) ? saved.history : base.history;
    const behaviorLog = Array.isArray(saved.behaviorLog) ? saved.behaviorLog : base.behaviorLog;
    const mood = MOODS.some((item) => item.id === saved.mood) ? saved.mood : base.mood;
    return {
      mood,
      energy: Number.isFinite(Number(saved.energy)) ? clamp(Number(saved.energy), 0, 100) : base.energy,
      crowd: Number.isFinite(Number(saved.crowd)) ? clamp(Number(saved.crowd), 0, 100) : base.crowd,
      history,
      behaviorLog
    };
  }

  const persisted = readStore();
  const initialConnection = getConnectionInfo();
  const autoLite = initialConnection.saveData || ['slow-2g', '2g'].includes(initialConnection.effectiveType);

  const state = {
    tripId: TRIPS[persisted.tripId] ? persisted.tripId : TRIP_ORDER[0],
    voiceAuto: persisted.voiceAuto !== false,
    lowData: typeof persisted.lowData === 'boolean' ? persisted.lowData : autoLite,
    localeDest: LOCAL_PACKS[persisted.localeDest] ? persisted.localeDest : 'london',
    project: hydrateProject(persisted.project),
    wellbeing: hydrateWellbeing(persisted.wellbeing)
  };

  const runtime = {
    plan: null,
    orderView: null,
    flags: { rain: false, soldOut: false, delay: false, tired: false },
    events: [],
    listening: false,
    recognizer: null,
    trackerTimer: null
  };

  const ui = {
    collabTab: 'discussions',
    collabDrafts: { discussions: '', resources: '', experiments: '' },
    selectedStop: 0
  };

  function saveStore() {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify({
        tripId: state.tripId,
        voiceAuto: state.voiceAuto,
        lowData: state.lowData,
        localeDest: state.localeDest,
        project: state.project,
        wellbeing: state.wellbeing
      }));
    } catch (error) {
      /* localStorage can be unavailable on restricted file contexts. */
    }
  }

  function currentTrip() {
    return TRIPS[state.tripId] || TRIPS[TRIP_ORDER[0]];
  }

  function makeFlags() {
    return { rain: false, soldOut: false, delay: false, tired: false };
  }

  function activeScenarios() {
    return Object.keys(runtime.flags).filter((key) => runtime.flags[key]);
  }

  function activeFlagCount() {
    return activeScenarios().length;
  }

  function activeFlagLabels() {
    return activeScenarios().map((key) => SCENARIO_META[key].short);
  }

  /* ---------------------------------------------------------
     Plan engine
     --------------------------------------------------------- */

  function soldOutOrderId(trip) {
    const ticketKey = runtime.flags.rain ? 'workshop' : 'boat';
    const ticket = trip.tickets[ticketKey];
    return ticket ? ticket.orderId : null;
  }

  function gapLabelForKey(trip, id) {
    if (id === 'museum') return '慢慢出门 · 等雨来';
    if (id === 'coffee') return '自由留白 · 回酒店歇脚';
    if (id === 'boatAlt') return trip.city === '苏州' ? '山塘慢走 · 等一班船' : '湖滨慢走 · 等一班船';
    if (id === 'workshopAlt') return '馆内休息 · 等下一场';
    return '自由留白 · 留给临时的好天气';
  }

  function buildPlan(trip) {
    const flags = runtime.flags;
    const offset = flags.delay ? 6 : 0;
    let sequence = trip.base.slice();

    if (flags.rain) {
      sequence = sequence.map((id) => trip.rainAlt[id] || id);
    }

    if (flags.soldOut) {
      if (sequence.includes('workshop')) {
        sequence = sequence.map((id) => (id === 'workshop' ? 'workshopAlt' : id));
      } else if (sequence.includes('boat')) {
        sequence = sequence.map((id) => (id === 'boat' ? 'boatAlt' : id));
      }
    }

    if (flags.tired) {
      if (sequence.includes('tea')) {
        sequence = sequence.map((id) => (id === 'tea' ? 'rest' : id));
      } else if (sequence.includes('gallery')) {
        sequence = sequence.map((id) => (id === 'gallery' ? 'restRain' : id));
      }
    }

    let current = 540 + offset;
    const stops = [];
    const gaps = {};

    sequence.forEach((id) => {
      const source = trip.stops[id];
      if (!source) return;
      const earliest = source.earliest ? source.earliest + offset : 0;
      const start = Math.max(current, earliest);
      if (start - current >= 15) {
        gaps[id] = {
          start: current,
          end: start,
          label: gapLabelForKey(trip, id)
        };
      }
      const end = start + source.duration;
      stops.push({
        ...source,
        id,
        start,
        end,
        timeLabel: formatClock(start),
        endLabel: formatClock(end)
      });
      current = end + (source.transit || 0);
    });

    return { stops, gaps, sequence };
  }

  function getOrderDisplayName(order, stop) {
    if (stop && stop.ticketName) return stop.ticketName;
    return order.product;
  }

  function buildOrderView(trip, plan) {
    const activeOrders = [];
    const seen = new Set();
    const activeOrderIds = new Set();

    plan.stops.forEach((stop) => {
      if (!stop.orderId) return;
      activeOrderIds.add(stop.orderId);
      const definition = trip.orders[stop.orderId];
      if (!definition) return;
      if (definition.amount <= 0) return;
      if (seen.has(stop.orderId)) return;
      seen.add(stop.orderId);
      let status = definition.status;
      if (runtime.flags.soldOut && stop.orderId === soldOutOrderId(trip)) {
        status = '已改签';
      } else if (runtime.flags.delay) {
        status = '时段已同步';
      }
      activeOrders.push({
        ...definition,
        id: stop.orderId,
        product: getOrderDisplayName(definition, stop),
        time: stop.timeLabel,
        status,
        canceled: false,
        stop
      });
    });

    if (runtime.flags.delay) {
      const taxi = trip.orders[trip.taxiOrderId];
      if (taxi && !activeOrderIds.has(trip.taxiOrderId)) {
        activeOrders.push({
          ...taxi,
          id: trip.taxiOrderId,
          time: '即时',
          status: '已支付',
          canceled: false,
          stop: null,
          isTaxi: true
        });
      }
    }

    const canceledOrders = [];
    trip.baseOrderIds.forEach((orderId) => {
      if (activeOrderIds.has(orderId)) return;
      const definition = trip.orders[orderId];
      if (!definition || definition.amount <= 0) return;
      canceledOrders.push({
        ...definition,
        id: orderId,
        time: '原时段',
        status: '已退款',
        canceled: true,
        refund: definition.amount
      });
    });

    const paid = activeOrders.reduce((total, order) => total + order.amount, 0);
    const refund = canceledOrders.reduce((total, order) => total + (order.refund || 0), 0);
    return {
      orders: [...activeOrders, ...canceledOrders],
      activeOrders,
      canceledOrders,
      paid,
      refund
    };
  }

  function ticketViewForPlan(trip, plan, orderView) {
    return plan.stops
      .filter((stop) => stop.ticketId && trip.tickets[stop.ticketId])
      .map((stop) => {
        const ticket = trip.tickets[stop.ticketId];
        let status = ticket.status;
        let statusClass = '';
        const activeOrder = orderView.activeOrders.find((order) => order.id === ticket.orderId);

        if (activeOrder) status = activeOrder.status;
        if (ticket.price === 0) {
          status = '预约成功';
          statusClass = 'status-free';
        }
        if (runtime.flags.soldOut && activeOrder && activeOrder.id === soldOutOrderId(trip)) {
          status = '已改签';
          statusClass = 'status-coral';
        }
        if (runtime.flags.delay && runtime.flags.soldOut && activeOrder && activeOrder.id === soldOutOrderId(trip)) {
          status = '已改签';
          statusClass = 'status-coral';
        }
        if (runtime.flags.delay && !(runtime.flags.soldOut && activeOrder && activeOrder.id === soldOutOrderId(trip))) {
          status = '时段已同步';
          statusClass = '';
        }

        return {
          ...ticket,
          ticketId: stop.ticketId,
          title: stop.ticketName || ticket.name,
          time: stop.timeLabel,
          area: stop.area,
          qty: ticket.qty,
          status,
          statusClass,
          stop
        };
      });
  }

  function makeBaselineEvent(trip, plan) {
    const orderView = buildOrderView(trip, plan);
    const ticketCount = plan.stops.filter((stop) => stop.ticketId).length;
    const activeOrderCount = orderView.activeOrders.length;
    return {
      time: nowClock(),
      title: '动态方案就绪',
      text: `${plan.stops.length} 站路线 · ${ticketCount} 张电子票 · ${activeOrderCount} 笔订单已接入守护。`
    };
  }

  function getWeather(trip) {
    const base = trip.weather;
    if (!runtime.flags.rain) {
      return {
        ...base,
        icon: base.icon,
        alert: '未来 4 小时无雨，户外段可以安心保留。',
        alertGood: true
      };
    }
    return {
      ...base,
      label: '阵雨',
      icon: 'rain',
      temp: base.temp - 4,
      high: base.high - 2,
      low: base.low,
      feels: base.feels - 4,
      rainChance: 86,
      humidity: 82,
      wind: '东北风 3 级',
      alert: '30 分钟后有短时阵雨，已提前切到室内备选。',
      alertGood: false
    };
  }

  function buildHourlyWeather(trip, weather) {
    const rain = runtime.flags.rain;
    const local = getLocalParts(trip.timezone);
    const offsets = [0, 1, 2, 3];
    const temps = rain
      ? [weather.temp, weather.temp - 2, weather.temp - 2, weather.temp - 1]
      : [weather.temp, weather.temp + 1, weather.temp, weather.temp - 2];
    const chances = rain ? [86, 74, 58, 42] : [weather.rainChance, weather.rainChance + 4, weather.rainChance + 2, weather.rainChance];
    const icons = rain ? ['rain', 'rain', 'rain', 'partly'] : ['partly', 'sun', 'partly', 'cloud'];

    return offsets.map((offset, index) => ({
      label: offset === 0 ? '现在' : `${pad2((local.hour + offset) % 24)}时`,
      icon: icons[index],
      temp: temps[index],
      chance: chances[index],
      rain: icons[index] === 'rain'
    }));
  }

  function scenarioEvent(key, trip, previousPlan, plan, previousView, nextView, source) {
    const newCanceled = nextView.canceledOrders.filter((order) => !previousView.canceledOrders.some((old) => old.id === order.id));
    const previousActiveIds = new Set(previousView.activeOrders.map((order) => order.id));
    const newActive = nextView.activeOrders.filter((order) => !order.isTaxi && !previousActiveIds.has(order.id));
    const newRefund = newCanceled.reduce((total, order) => total + (order.refund || 0), 0);
    const labels = newActive.map((order) => getOrderDisplayName(order, order.stop)).join('、');

    if (key === 'rain') {
      const sourceText = newCanceled.length
        ? `${newCanceled.length} 笔订单退款共 ${formatMoney(newRefund)}`
        : '没有新增退款';
      const newText = newActive.length ? `新订${labels}` : '沿用现有预约与餐位';
      return {
        title: '阵雨预警',
        text: `3 处户外停留改为室内；${sourceText}，${newText}。`,
        voice: `阵雨还有 30 分钟到达。已切换到雨天方案，3 个户外停留改到室内，${sourceText}，${newText}。现在从 ${plan.stops[0].timeLabel} 的${plan.stops[0].title}开始。`,
        log: '触发阵雨预警 → 路线切换为室内备选'
      };
    }

    if (key === 'soldOut') {
      const targetId = runtime.flags.rain ? 'workshop' : 'boat';
      const altId = runtime.flags.rain ? 'workshopAlt' : 'boatAlt';
      const oldStop = previousPlan.stops.find((stop) => stop.id === targetId);
      const newStop = plan.stops.find((stop) => stop.id === altId);
      const oldTime = oldStop ? oldStop.timeLabel : '';
      const oldTitle = oldStop ? oldStop.title : '原班次';
      const newTime = newStop ? newStop.timeLabel : '';
      const newTitle = newStop ? newStop.title : '候补班次';
      return {
        title: '门票售罄',
        text: `${oldTime} 的「${oldTitle}」售罄，已锁定 ${newTime} 的「${newTitle}」，后续行程自动顺延。`,
        voice: `${oldTitle}已经售罄。已锁定 ${newTime} 的${newTitle}，后面的安排会自动顺延。`,
        log: '触发门票售罄 → 自动锁定候补班次'
      };
    }

    if (key === 'delay') {
      const taxi = trip.orders[trip.taxiOrderId];
      return {
        title: '地铁延误',
        text: `地铁 1 号线延误 18 分钟；已改乘出租车，整体顺延 6 分钟，新增补差 ${formatMoney(taxi ? taxi.amount : 0)}。`,
        voice: `地铁延误 18 分钟，已改乘出租车，整体只顺延 6 分钟，新增补差 ${taxi ? taxi.amount : 0} 元。`,
        log: '触发地铁延误 → 改乘出租车并顺延 6 分钟'
      };
    }

    const oldStop = previousPlan.stops.find((stop) => ['tea', 'gallery'].includes(stop.id));
    const newStop = plan.stops.find((stop) => ['rest', 'restRain'].includes(stop.id));
    const oldTitle = oldStop ? oldStop.title : '下午安排';
    const newTitle = newStop ? newStop.title : '书房慢坐';
    const refundText = newCanceled.length && newRefund > 0 ? `，退款 ${formatMoney(newRefund)}` : '，取消原预约';
    return {
      title: '能量告急',
      text: `已把「${oldTitle}」换成「${newTitle}」${newCanceled.length ? refundText : ''}，下午改为低强度停留。`,
      voice: `收到，今天不硬撑。已把${oldTitle}换成${newTitle}${newCanceled.length ? refundText : ''}，下午留出 ${newStop ? newStop.duration : 70} 分钟，什么都不赶。`,
      log: '触发能量告急 → 下午转为低强度'
    };
  }

  /* ---------------------------------------------------------
     Voice: auto narration + manual speech + commands
     --------------------------------------------------------- */

  const speech = {
    supported: typeof window !== 'undefined' && 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window,
    speaking: false,
    pending: null,
    sequence: 0,
    current: null,
    hideTimer: null,
    checkTimer: null,
    pendingHideTimer: null
  };

  const Recognition = typeof window !== 'undefined' ? (window.SpeechRecognition || window.webkitSpeechRecognition) : null;

  function getVoices() {
    if (!speech.supported) return [];
    try {
      return window.speechSynthesis.getVoices() || [];
    } catch (error) {
      return [];
    }
  }

  function pickVoice(lang) {
    const voices = getVoices();
    const normalized = String(lang).toLowerCase().replace('_', '-');
    const exact = voices.find((voice) => String(voice.lang).toLowerCase().replace('_', '-') === normalized);
    if (exact) return exact;
    const base = normalized.split('-')[0];
    return voices.find((voice) => String(voice.lang).toLowerCase().startsWith(base)) || null;
  }

  function waitForVoices(timeout = 700) {
    return new Promise((resolve) => {
      if (!speech.supported) return resolve();
      if (getVoices().length) return resolve();
      let settled = false;
      const finish = () => {
        if (settled) return;
        settled = true;
        resolve();
      };
      try {
        window.speechSynthesis.addEventListener('voiceschanged', finish, { once: true });
      } catch (error) {
        /* Older implementations do not support the event. */
      }
      window.setTimeout(finish, timeout);
    });
  }

  function showVoiceDock(text, kicker = 'ROAM VOICE') {
    const dock = $('#voiceDock');
    if (!dock) return;
    const textNode = $('#voiceDockText');
    if (textNode) textNode.textContent = text;
    const kickerNode = $('.voice-dock-kicker', dock);
    if (kickerNode) kickerNode.textContent = kicker;
    dock.classList.add('is-visible');
  }

  function hideVoiceDock() {
    const dock = $('#voiceDock');
    if (dock) dock.classList.remove('is-visible');
  }

  function clearSpeechTimers() {
    if (speech.hideTimer) {
      window.clearTimeout(speech.hideTimer);
      speech.hideTimer = null;
    }
    if (speech.checkTimer) {
      window.clearTimeout(speech.checkTimer);
      speech.checkTimer = null;
    }
    if (speech.pendingHideTimer) {
      window.clearTimeout(speech.pendingHideTimer);
      speech.pendingHideTimer = null;
    }
  }

  function schedulePendingHide() {
    if (speech.pendingHideTimer) window.clearTimeout(speech.pendingHideTimer);
    speech.pendingHideTimer = window.setTimeout(() => {
      if (speech.pending && !speech.speaking) hideVoiceDock();
    }, 7000);
  }

  function finishSpeech(sequence) {
    if (sequence !== speech.sequence) return;
    speech.speaking = false;
    document.body.classList.remove('is-speaking');
    if (speech.pending) return;
    if (speech.hideTimer) window.clearTimeout(speech.hideTimer);
    speech.hideTimer = window.setTimeout(() => {
      if (!speech.speaking && !speech.pending) hideVoiceDock();
    }, 4500);
  }

  function internalSpeak(text, options = {}) {
    const {
      lang = 'zh-CN',
      rate = 1,
      auto = false,
      manual = false,
      force = false
    } = options;

    if (!speech.supported) {
      if (manual) toast('当前浏览器不支持语音合成，可以使用文字继续。');
      return false;
    }

    if (auto && !state.voiceAuto && !force) return false;
    const actualManual = manual || force;

    speech.sequence += 1;
    const sequence = speech.sequence;
    clearSpeechTimers();
    speech.pending = null;

    try {
      window.speechSynthesis.cancel();
    } catch (error) {
      /* ignore cancel errors */
    }

    const utterance = new SpeechSynthesisUtterance(String(text));
    utterance.lang = lang;
    utterance.rate = rate;
    utterance.pitch = 1;
    const voice = pickVoice(lang);
    if (voice) utterance.voice = voice;
    speech.current = utterance;

    utterance.onstart = () => {
      if (sequence !== speech.sequence) return;
      speech.speaking = true;
      speech.pending = null;
      if (speech.checkTimer) {
        window.clearTimeout(speech.checkTimer);
        speech.checkTimer = null;
      }
      if (speech.hideTimer) {
        window.clearTimeout(speech.hideTimer);
        speech.hideTimer = null;
      }
      document.body.classList.add('is-speaking');
      showVoiceDock(String(text), 'ROAM VOICE · 正在播报');
    };

    utterance.onend = () => {
      finishSpeech(sequence);
    };

    utterance.onerror = (event) => {
      if (sequence !== speech.sequence) return;
      const reason = event && event.error ? event.error : 'unknown';
      if (reason === 'interrupted' || reason === 'canceled') return;
      speech.speaking = false;
      document.body.classList.remove('is-speaking');

      if (reason === 'not-allowed' || reason === 'synthesis-failed') {
        speech.pending = { text: String(text), lang, rate };
        showVoiceDock('轻触页面任意位置，我就能继续播报。', 'VOICE · 等待启用');
        schedulePendingHide();
        return;
      }

      if (actualManual) toast('这段语音没有播放成功，可以再试一次。');
      if (!speech.pending) hideVoiceDock();
    };

    try {
      window.speechSynthesis.speak(utterance);
    } catch (error) {
      if (actualManual) toast('当前环境无法播放语音。');
      return false;
    }

    if (auto && !speech.speaking) {
      speech.checkTimer = window.setTimeout(() => {
        if (sequence !== speech.sequence || speech.speaking) return;
        speech.pending = { text: String(text), lang, rate };
        showVoiceDock('轻触页面任意位置，我就能继续播报。', 'VOICE · 等待启用');
        schedulePendingHide();
      }, 3500);
    }

    return true;
  }

  function speakNow(text, options = {}) {
    return internalSpeak(text, { ...options, manual: true });
  }

  function announce(text, options = {}) {
    if (!speech.supported) return false;
    if (!state.voiceAuto && !options.force) return false;
    return internalSpeak(text, { ...options, auto: true, force: !!options.force });
  }

  function stopSpeech() {
    speech.sequence += 1;
    speech.pending = null;
    speech.speaking = false;
    clearSpeechTimers();
    speech.pendingHideTimer = null;
    if (speech.supported) {
      try {
        window.speechSynthesis.cancel();
      } catch (error) {
        /* ignore */
      }
    }
    document.body.classList.remove('is-speaking');
    hideVoiceDock();
  }

  function unlockSpeech() {
    if (!speech.pending || !state.voiceAuto) return;
    const pending = speech.pending;
    speech.pending = null;
    window.setTimeout(() => {
      internalSpeak(pending.text, {
        lang: pending.lang,
        rate: pending.rate,
        auto: true
      });
    }, 32);
  }

  function renderVoiceUI() {
    const button = $('#voiceToggle');
    const label = $('#voiceToggleLabel');
    if (!button || !label) return;

    if (!speech.supported) {
      button.setAttribute('aria-pressed', 'false');
      button.disabled = true;
      label.textContent = '语音不可用';
      setText('#voiceFloatText', '当前浏览器不支持语音');
      return;
    }

    button.disabled = false;
    button.setAttribute('aria-pressed', String(state.voiceAuto));
    label.textContent = state.voiceAuto ? '自动语音 开' : '自动语音 关';
    button.title = state.voiceAuto
      ? '变化发生时自动语音播报，点击关闭'
      : '自动语音已关闭，点击开启';
    setText('#voiceFloatText', state.voiceAuto ? '语音跟随变化 · 自动播报' : '自动语音已关闭 · 可手动朗读');
  }

  function toggleVoiceAuto() {
    if (!speech.supported) {
      toast('当前浏览器不支持语音合成。');
      return;
    }
    state.voiceAuto = !state.voiceAuto;
    if (!state.voiceAuto) {
      stopSpeech();
      toast('自动语音已关闭，仍可手动朗读。');
    } else {
      speech.pending = null;
      speakNow('自动语音已开启。变化发生时，我会告诉你。', { rate: 1.02 });
    }
    saveStore();
    renderVoiceUI();
  }

  function buildPlanSpeech() {
    const trip = currentTrip();
    const plan = runtime.plan || buildPlan(trip);
    const orderView = runtime.orderView || buildOrderView(trip, plan);
    const weather = getWeather(trip);
    const flags = activeFlagLabels();
    const pieces = [
      `${trip.city}${trip.name}，${weather.label}，${Math.round(weather.temp)} 摄氏度，${plan.stops.length} 个停靠点。`
    ];
    if (flags.length) {
      pieces.push(`已经处理 ${flags.length} 类变化：${flags.join('、')}。`);
    }
    if (plan.stops[0]) {
      pieces.push(`第一站 ${plan.stops[0].timeLabel}，${plan.stops[0].title}。`);
    }
    if (plan.stops[plan.stops.length - 1]) {
      pieces.push(`最后一站 ${plan.stops[plan.stops.length - 1].timeLabel}，${plan.stops[plan.stops.length - 1].title}。`);
    }
    pieces.push(`当前订单支付 ${orderView.paid} 元${orderView.refund ? `，已退款 ${orderView.refund} 元` : ''}。`);
    return pieces.join('');
  }

  function speakPlan() {
    speakNow(buildPlanSpeech(), { label: '今日方案' });
  }

  function buildWelcomeSpeech() {
    const trip = currentTrip();
    const plan = runtime.plan || buildPlan(trip);
    return `你好，我是漫游。这个周末的${trip.city}${trip.name}方案已经准备好，${plan.stops.length} 个停靠点。变化来了，我会自动重排并告诉你。`;
  }

  function handleVoiceCommand(raw) {
    const transcript = String(raw || '').trim();
    if (!transcript) {
      toast('没有听清，可以说：下雨了、票卖完了，或者我累了。');
      return;
    }

    const normalized = transcript.toLowerCase().replace(/[\s，。,.!?！？、]/g, '');

    if (/(重置|恢复|还原|reset)/.test(normalized)) {
      resetPlan('voice');
      return;
    }

    if (/(下雨|阵雨|雨天|rain)/.test(normalized)) {
      applyScenario('rain', 'voice');
      return;
    }

    if (/(售罄|卖完|没票|抢不到|soldout|sold out)/.test(normalized)) {
      applyScenario('soldOut', 'voice');
      return;
    }

    if (/(延误|堵车|迟到|delay)/.test(normalized)) {
      applyScenario('delay', 'voice');
      return;
    }

    if (/(好累|累了|走不动|没力气|疲惫|tired)/.test(normalized)) {
      applyScenario('tired', 'voice');
      return;
    }

    if (/(总结|摘要|播报|听一下|说说|summary)/.test(normalized)) {
      speakPlan();
      logBehavior('询问 · 朗读当前方案', 'voice');
      toast('正在播报当前方案');
      return;
    }

    if (/(关闭|关掉).*语音|静音|stopvoice/.test(normalized)) {
      if (state.voiceAuto) {
        state.voiceAuto = false;
        saveStore();
      }
      stopSpeech();
      renderVoiceUI();
      toast('自动语音已关闭');
      return;
    }

    if (/(开启|打开).*语音|startvoice/.test(normalized)) {
      if (!state.voiceAuto) {
        state.voiceAuto = true;
        saveStore();
        renderVoiceUI();
      }
      speakNow('自动语音已开启。', { rate: 1.02 });
      return;
    }

    if (/(省流量|低数据|轻量|lowdata)/.test(normalized)) {
      setLowData(true, { announce: true });
      return;
    }

    if (/(苏州)/.test(normalized)) {
      switchTrip('suzhou', 'voice');
      return;
    }

    if (/(杭州)/.test(normalized)) {
      switchTrip('hangzhou', 'voice');
      return;
    }

    toast(`听到「${transcript}」。可以试试：下雨了、票卖完了、地铁延误、我累了。`);
  }

  function startVoiceCommand() {
    if (runtime.listening) {
      stopVoiceCommand();
      return;
    }
    if (speech.speaking || speech.pending) stopSpeech();
    if (!Recognition) {
      toast('当前浏览器不支持语音识别，可以直接用场景按钮触发变化。');
      return;
    }
    if (!window.isSecureContext) {
      toast('麦克风需要 localhost 或 HTTPS 页面；本地文件可直接用按钮体验。');
      return;
    }

    try {
      const recognition = new Recognition();
      recognition.lang = 'zh-CN';
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;
      runtime.recognizer = recognition;
      runtime.listening = true;
      renderGuardCard(currentTrip(), runtime.plan, runtime.orderView);

      recognition.onresult = (event) => {
        const result = event.results && event.results[0] && event.results[0][0];
        const transcript = result ? result.transcript : '';
        runtime.listening = false;
        runtime.recognizer = null;
        handleVoiceCommand(transcript);
      };

      recognition.onerror = (event) => {
        runtime.listening = false;
        runtime.recognizer = null;
        renderGuardCard(currentTrip(), runtime.plan, runtime.orderView);
        const error = event && event.error ? event.error : 'unknown';
        if (error === 'not-allowed' || error === 'service-not-allowed') {
          toast('没有麦克风权限，可以在浏览器地址栏重新授权。');
        } else if (error === 'no-speech') {
          toast('没有听到声音，再说一次试试。');
        } else if (error === 'aborted') {
          /* User stopped listening. */
        } else {
          toast('这次没有听清，可以再说一次，或者直接点场景按钮。');
        }
      };

      recognition.onend = () => {
        runtime.listening = false;
        if (runtime.recognizer === recognition) runtime.recognizer = null;
        renderGuardCard(currentTrip(), runtime.plan, runtime.orderView);
      };

      recognition.start();
    } catch (error) {
      runtime.listening = false;
      runtime.recognizer = null;
      renderGuardCard(currentTrip(), runtime.plan, runtime.orderView);
      toast('语音识别没有启动成功，可以直接用场景按钮触发变化。');
    }
  }

  function stopVoiceCommand() {
    runtime.listening = false;
    const recognition = runtime.recognizer;
    runtime.recognizer = null;
    if (recognition) {
      try {
        recognition.stop();
      } catch (error) {
        /* ignore */
      }
    }
    renderGuardCard(currentTrip(), runtime.plan, runtime.orderView);
  }

  /* ---------------------------------------------------------
     Behavior log + project tracking helpers
     --------------------------------------------------------- */

  function logBehavior(text, kind = 'auto') {
    state.wellbeing.behaviorLog.unshift({
      time: nowClock(),
      kind,
      text
    });
    if (state.wellbeing.behaviorLog.length > 16) {
      state.wellbeing.behaviorLog.length = 16;
    }
  }

  function sourceKind(source) {
    if (source === 'voice') return 'voice';
    if (source === 'wellbeing') return 'choice';
    return 'manual';
  }

  function projectCounts() {
    return {
      discussions: state.project.discussions.length,
      resources: state.project.resources.length,
      experiments: state.project.experiments.length,
      outputs: state.project.outputs.length
    };
  }

  function topProjectTags(limit = 5) {
    const counts = new Map();
    ['discussions', 'resources', 'experiments', 'outputs'].forEach((key) => {
      state.project[key].forEach((item) => {
        (item.tags || []).forEach((tag) => {
          counts.set(tag, (counts.get(tag) || 0) + 1);
        });
      });
    });
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, limit)
      .map(([tag]) => tag);
  }

  function pendingOutput() {
    return state.project.outputs.find((output) => output.status !== '已归档') || null;
  }

  function projectSummaryText() {
    const counts = projectCounts();
    const pending = pendingOutput();
    const nextStep = pending
      ? `下一步：把「${pending.title}」补上本周雨情验证，再归档为下一版。`
      : '下一步：把当前路线归档为一项新成果。';
    const lastTracked = state.project.lastTracked;
    const tracked = lastTracked ? `最近自动追踪到「${lastTracked.title}」，已并入资料库。` : '';
    return `项目已汇集 ${counts.discussions} 条讨论、${counts.resources} 份资料、${counts.experiments} 条实验记录，沉淀 ${counts.outputs} 项成果。当前主线是：先保室内备选，再留户外弹性。`;
  }

  function projectSummarySpeech() {
    const counts = projectCounts();
    return `周末漫游志第三期，已经汇集 ${counts.discussions} 条讨论、${counts.resources} 份资料、${counts.experiments} 条实验记录，沉淀 ${counts.outputs} 项成果。当前主线是先保室内备选，再留户外弹性。下一步，把待更新的成果补齐，再归档新版。`;
  }

  function focusSnapshot() {
    const active = document.activeElement;
    if (active && active.id === 'collabInput') {
      return {
        id: active.id,
        start: active.selectionStart,
        end: active.selectionEnd
      };
    }
    return null;
  }

  function restoreFocus(snapshot) {
    if (!snapshot) return;
    const node = document.getElementById(snapshot.id);
    if (!node) return;
    node.focus();
    try {
      node.setSelectionRange(snapshot.start, snapshot.end);
    } catch (error) {
      /* Some input types do not support selection. */
    }
  }

  function trackNext(manual = false) {
    const project = state.project;
    const queue = project.trackerQueue;
    if (!Array.isArray(queue) || project.trackerIndex >= queue.length) {
      if (manual) toast('演示追踪队列已经追踪完了。');
      return false;
    }
    const source = queue[project.trackerIndex];
    project.trackerIndex += 1;

    const alreadyThere = project.resources.some((resource) => resource.title === source.title);
    if (!alreadyThere) {
      const resource = {
        id: uid('r'),
        title: source.title,
        source: source.source,
        type: source.type,
        note: source.note,
        tags: source.tags,
        links: ['项目主线'],
        tracked: true
      };
      project.resources.unshift(resource);
      project.lastTracked = {
        title: source.title,
        source: source.source,
        time: nowClock()
      };
    }
    saveStore();
    renderCollab({ preserveFocus: true });
    if (manual) toast('信息雷达补充了 1 条资料，摘要已更新。');
    return true;
  }

  function startTrackerClock() {
    if (runtime.trackerTimer) window.clearInterval(runtime.trackerTimer);
    runtime.trackerTimer = window.setInterval(() => {
      if (document.hidden) return;
      if (!state.project.autoTrack) return;
      if (state.project.trackerIndex >= state.project.trackerQueue.length) return;
      trackNext(false);
    }, 18000);
  }

  /* ---------------------------------------------------------
     Trip actions
     --------------------------------------------------------- */

  function scrollToPlanner() {
    const planner = $('#planner');
    if (!planner) return;
    planner.scrollIntoView({
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
      block: 'start'
    });
  }

  function applyScenario(key, source = 'manual', options = {}) {
    if (!SCENARIO_META[key]) return false;
    if (runtime.flags[key]) {
      const message = '这个变化已经处理过了，不需要重复触发。';
      toast(message);
      if (source === 'voice') announce(message, { force: true });
      return false;
    }

    const trip = currentTrip();
    const previousPlan = buildPlan(trip);
    const previousView = buildOrderView(trip, previousPlan);

    runtime.flags[key] = true;
    const plan = buildPlan(trip);
    const orderView = buildOrderView(trip, plan);
    const info = scenarioEvent(key, trip, previousPlan, plan, previousView, orderView, source);

    runtime.events.unshift({
      time: nowClock(),
      title: info.title,
      text: info.text
    });
    if (runtime.events.length > 12) runtime.events.length = 12;

    const firstChanged = plan.stops.findIndex((stop) => stop.changeTag);
    if (firstChanged >= 0 && key !== 'delay') ui.selectedStop = firstChanged;

    const kind = sourceKind(source);
    let behaviorText = info.log;
    if (source === 'wellbeing') behaviorText = '根据当前状态 → 下午转为低强度';
    logBehavior(behaviorText, kind);
    saveStore();

    renderPlanner();
    renderHero();
    renderWellbeing();

    announce(info.voice, { force: source === 'voice' });

    if (source === 'manual') {
      toast(`${SCENARIO_META[key].title}已处理，路线、票务和订单已同步。`);
    }
    if (source === 'wellbeing') {
      toast('路线已经调轻，下午先留一段低强度停留。');
      if (options.scroll) {
        window.setTimeout(scrollToPlanner, prefersReducedMotion() ? 0 : 500);
      }
    }
    return true;
  }

  function resetPlan(source = 'manual') {
    const trip = currentTrip();
    if (activeFlagCount() === 0) {
      toast('当前就是初始方案。');
      return false;
    }

    runtime.flags = makeFlags();
    runtime.plan = buildPlan(trip);
    runtime.orderView = buildOrderView(trip, runtime.plan);
    runtime.events = [makeBaselineEvent(trip, runtime.plan)];
    ui.selectedStop = 0;

    logBehavior('恢复初始方案', sourceKind(source));
    saveStore();

    renderPlanner();
    renderHero();
    renderWellbeing();
    announce('已恢复到初始方案，票务与订单也已还原。', { force: source === 'voice' });
    toast('已恢复初始方案。');
    return true;
  }

  function switchTrip(id, source = 'manual') {
    if (!TRIPS[id] || state.tripId === id) {
      if (state.tripId === id) toast('当前已经是这个目的地。');
      return false;
    }

    state.tripId = id;
    runtime.flags = makeFlags();
    ui.selectedStop = 0;
    runtime.plan = buildPlan(currentTrip());
    runtime.orderView = buildOrderView(currentTrip(), runtime.plan);
    runtime.events = [makeBaselineEvent(currentTrip(), runtime.plan)];

    logBehavior(`切换到${currentTrip().city} · ${currentTrip().name}`, sourceKind(source));
    saveStore();

    renderTripSwitch();
    renderHero();
    renderPlanner();
    renderWellbeing();

    const trip = currentTrip();
    const weather = getWeather(trip);
    announce(`已切换为${trip.city}${trip.name}。${weather.label}，${Math.round(weather.temp)} 摄氏度，${runtime.plan.stops.length} 个停靠点。`, { force: source === 'voice' });
    if (source !== 'voice') toast(`已切换到${trip.city} · ${trip.name}`);
    return true;
  }

  /* ---------------------------------------------------------
     Local destination actions
     --------------------------------------------------------- */

  function switchLocalDestination(id) {
    if (!LOCAL_PACKS[id] || state.localeDest === id) {
      if (state.localeDest === id) toast('当前已经是这个学习目的地。');
      return;
    }
    state.localeDest = id;
    saveStore();
    renderLocal();
    const pack = LOCAL_PACKS[id];
    const local = getLocalParts(pack.timezone);
    announce(`已切换到${pack.name}学习包。当地现在是 ${local.clock}，${pack.course.label}，${pack.phrases.length} 句场景口语已就绪。`);
  }

  function setLowData(value, options = {}) {
    const next = !!value;
    if (state.lowData === next) {
      if (options.announce) toast(next ? '已经处于轻量模式。' : '当前是标准模式。');
      return;
    }
    state.lowData = next;
    document.body.classList.toggle('low-data', next);
    if (options.persist !== false) saveStore();
    renderEnvBadge();
    renderLocal();
    if (options.announce !== false) {
      toast(next ? '轻量模式已开启：动效与装饰层已降级。' : '已回到标准模式。');
    }
  }

  function renderEnvBadge() {
    const badge = $('#envBadge');
    const text = $('#envBadgeText');
    const use = $('#envBadgeIcon use');
    if (!badge || !text || !use) return;
    const connection = getConnectionInfo();

    badge.classList.remove('is-lite', 'is-offline');
    if (!connection.online) {
      badge.classList.add('is-offline');
      text.textContent = '离线';
      use.setAttribute('href', '#i-wifi-off');
      badge.title = '当前离线，行程、地图与本地记录仍可使用';
    } else if (state.lowData) {
      badge.classList.add('is-lite');
      text.textContent = '轻量';
      use.setAttribute('href', '#i-download');
      badge.title = '轻量模式：动效与装饰层已降级';
    } else {
      text.textContent = '在线';
      use.setAttribute('href', '#i-wifi');
      badge.title = '网络在线';
    }
  }

  /* ---------------------------------------------------------
     Render: header, hero, trip switcher
     --------------------------------------------------------- */

  function renderTripSwitch() {
    const mount = $('#tripSwitch');
    if (!mount) return;
    mount.innerHTML = TRIP_ORDER.map((id) => {
      const trip = TRIPS[id];
      const active = trip.id === state.tripId;
      return `
        <button class="trip-btn ${active ? 'is-active' : ''}" type="button" data-action="switch-trip" data-trip="${trip.id}" aria-pressed="${active}">
          <span class="trip-btn-en">${trip.en}</span>
          <span class="trip-btn-cn">${trip.city}</span>
          <span class="trip-btn-name">${trip.name}</span>
        </button>
      `;
    }).join('');
  }

  function renderHero() {
    const trip = currentTrip();
    const plan = runtime.plan || buildPlan(trip);
    const weather = getWeather(trip);
    const range = getWeekendRange();
    const count = activeFlagCount();

    setText('#heroDateMeta', `本周末 · ${getWeekendLabel(range)}`);
    if (plan.stops[0]) {
      setText('#heroFirstStop', `首站 ${plan.stops[0].timeLabel} · ${plan.stops[0].title}`);
    }
    setText('#heroStopMeta', `${trip.people} 人同行 · ${plan.stops.length} 站`);
    setText('#postcardTripName', `${trip.city} · ${trip.name}`);
    setText('#postcardDate', getDotRange(range));
    setText('#postcardMeta', `${trip.days} 天 · ${plan.stops.length} 站`);
    setText('#postcardWeather', `${weather.label} · ${Math.round(weather.temp)}°`);
    setText('#heroHandledStat', String(count));
    setText('#plannerStopStat', String(plan.stops.length));
    setText('#guardCount', `${count} 次变化`);

    const weatherIcon = $('#postcardWeatherIcon');
    if (weatherIcon) weatherIcon.innerHTML = icon(weather.icon);

    const first = $('#heroFirstStop');
    if (first && plan.stops[0]) first.title = `${plan.stops[0].timeLabel} · ${plan.stops[0].title}`;
  }

  /* ---------------------------------------------------------
     Render: planner cards
     --------------------------------------------------------- */

  function mapBackground(trip) {
    const labels = trip.map.labels.map((label) => (
      `<text class="map-label map-label--${label.kind || 'tiny'}" x="${label.x}" y="${label.y}">${escapeHTML(label.text)}</text>`
    )).join('');

    return `
      <svg class="map-bg" viewBox="0 0 800 500" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <pattern id="mapGrid-${trip.id}" width="50" height="50" patternUnits="userSpaceOnUse">
            <path class="map-grid-line" d="M0 0H50M0 0V50" fill="none"></path>
          </pattern>
        </defs>
        <rect width="800" height="500" fill="#ede8da"></rect>
        <rect width="800" height="500" fill="url(#mapGrid-${trip.id})"></rect>
        ${trip.map.water.map((d) => `<path class="map-water" d="${d}"></path>`).join('')}
        ${trip.map.parks.map((d, index) => `<path class="map-park ${index ? 'map-park--deep' : ''}" d="${d}"></path>`).join('')}
        ${trip.map.roads.map((d) => `<path class="map-road" d="${d}"></path>`).join('')}
        ${trip.map.dashRoads.map((d) => `<path class="map-road map-road--thin map-road--dash" d="${d}"></path>`).join('')}
        ${labels}
        <g class="map-compass" transform="translate(744 44)" aria-hidden="true">
          <circle r="18"></circle>
          <path d="M0-14V14M-6 0H6"></path>
          <text class="map-compass-text" x="0" y="-26" text-anchor="middle">N</text>
        </g>
      </svg>
    `;
  }

  function renderMapCard(trip, plan) {
    const mount = $('#mapCard');
    if (!mount) return;
    if (ui.selectedStop >= plan.stops.length) ui.selectedStop = 0;
    const selected = plan.stops[ui.selectedStop] || plan.stops[0];
    const points = plan.stops.map((stop) => ({
      x: stop.coords[0],
      y: stop.coords[1]
    }));
    const route = smoothPath(points);
    const flags = activeFlagLabels();
    const status = flags.length ? '已重排 · ' + flags.join(' / ') : '实时动线';
    const range = getWeekendRange();

    const pins = plan.stops.map((stop, index) => {
      const x = (stop.coords[0] / 800) * 100;
      const y = (stop.coords[1] / 500) * 100;
      const active = index === ui.selectedStop;
      const labelSide = stop.coords[0] > 520 ? 'label-left' : '';
      return `
        <button
          class="map-pin cat-${stop.category} ${active ? 'is-active' : ''} ${labelSide}"
          type="button"
          style="left:${x}%;top:${y}%"
          data-action="select-stop"
          data-index="${index}"
          aria-label="第 ${index + 1} 站，${escapeHTML(stop.title)}，${stop.timeLabel}"
          aria-pressed="${active}"
        >
          <span class="pin-index">${pad2(index + 1)}</span>
          <span class="pin-label">${stop.timeLabel} · ${escapeHTML(stop.title)}</span>
        </button>
      `;
    }).join('');

    const selectedIndex = selected ? plan.stops.indexOf(selected) : 0;

    mount.innerHTML = `
      <div class="card-head">
        <div>
          <span class="card-kicker">ROUTE MAP / SCHEMATIC</span>
          <h3>今天的动线</h3>
        </div>
        <span class="card-chip">${plan.stops.length} 站 · 非导航</span>
      </div>
      <div class="map-stage">
        ${mapBackground(trip)}
        <svg class="map-route" viewBox="0 0 800 500" preserveAspectRatio="none" aria-hidden="true">
          <path class="map-route-shadow" d="${route}"></path>
          <path class="map-route-line" d="${route}"></path>
          <path class="map-route-flow" d="${route}"></path>
        </svg>
        <div class="map-pins">${pins}</div>
        <div class="map-overlay-top">
          <span class="map-overlay-chip map-overlay-chip--strong">${status}</span>
          <span class="map-overlay-chip">${weekdayCN(range.start)} · ${monthDay(range.start)}</span>
        </div>
        <div class="map-legend" aria-hidden="true">
          <span><i class="legend-dot legend-dot--outdoor"></i>户外</span>
          <span><i class="legend-dot legend-dot--indoor"></i>室内</span>
          <span><i class="legend-dot legend-dot--ticket"></i>票务</span>
          <span><i class="legend-dot legend-dot--food"></i>餐食</span>
        </div>
      </div>
      <div class="map-foot">
        <span class="map-foot-index">${pad2(selectedIndex + 1)} / ${pad2(plan.stops.length)}</span>
        <div class="map-foot-copy">
          <p class="map-foot-title">${escapeHTML(selected.title)}<span>${escapeHTML(selected.area)}</span></p>
          <p class="map-foot-note" title="${escapeHTML(selected.note)}">${escapeHTML(selected.note)}</p>
        </div>
        <span class="map-foot-time">${selected.timeLabel}</span>
      </div>
    `;
  }

  function renderItineraryCard(trip, plan) {
    const mount = $('#itineraryCard');
    if (!mount) return;
    const range = getWeekendRange();
    const hasDelay = runtime.flags.delay;
    const hasTired = runtime.flags.tired;
    const hasRain = runtime.flags.rain;

    let alert = '';
    if (hasTired) {
      alert = `<div class="schedule-alert schedule-alert--green">${icon('battery')}<span>低强度模式：下午不再赶景点，留出一段真正能坐下来的空白。</span></div>`;
    } else if (hasDelay) {
      alert = `<div class="schedule-alert">${icon('train')}<span>地铁延误 18 分钟，已改乘出租车；整体顺延 6 分钟并同步了订单时段。</span></div>`;
    } else if (hasRain) {
      alert = `<div class="schedule-alert">${icon('rain')}<span>雨天方案已生效：户外停留换成室内备选，游船与茶山订单已自动退改。</span></div>`;
    }

    const items = [];
    plan.stops.forEach((stop, index) => {
      const gap = plan.gaps[stop.id];
      if (gap) {
        items.push(`
          <li class="timeline-gap">
            <span></span>
            <span class="timeline-rail"><span class="timeline-dot" style="visibility:hidden"></span></span>
            <span class="timeline-gap-body">${icon('clock')}${escapeHTML(gap.label)} · 留白 ${Math.round(gap.end - gap.start)} 分钟</span>
          </li>
        `);
      }

      const badge = stop.changeTag ? `<span class="timeline-badge ${stop.changeTag.includes('雨天') ? '' : 'badge-green'}">${escapeHTML(stop.changeTag)}</span>` : '';
      items.push(`
        <li class="timeline-item ${index === plan.stops.length - 1 ? 'is-last' : ''}">
          <div class="timeline-time">${stop.timeLabel}<span>${formatDuration(stop.duration)}</span></div>
          <div class="timeline-rail">
            <span class="timeline-dot cat-${stop.category}">${icon(stop.icon)}</span>
          </div>
          <div class="timeline-body">
            <div class="timeline-title-row">
              <h4 class="timeline-title">${escapeHTML(stop.title)}</h4>
              ${badge}
            </div>
            <p class="timeline-note" title="${escapeHTML(stop.note)}">${escapeHTML(stop.note)}</p>
            <div class="timeline-meta">
              <span>${icon('pin')}${escapeHTML(stop.area)}</span>
              ${stop.ticketId ? `<span>${icon('ticket')}${stop.ticketName ? '已锁定票务' : '电子票'}</span>` : ''}
            </div>
          </div>
        </li>
      `);

      if (stop.transit) {
        items.push(`
          <li class="timeline-transfer" aria-hidden="true">
            <span></span>
            <span class="timeline-rail"></span>
            <span class="timeline-transfer-label">${icon(stop.transitLabel === '打车' ? 'train' : 'walk')}${stop.transit} 分钟 · ${escapeHTML(stop.transitLabel)}</span>
          </li>
        `);
      }
    });

    mount.innerHTML = `
      <div class="card-head">
        <div>
          <span class="card-kicker">SCHEDULE / ${weekdayCN(range.start).toUpperCase()}</span>
          <h3>${weekdayCN(range.start)} · 一日慢行</h3>
        </div>
        <span class="card-chip card-chip--green">${plan.stops.length} 站</span>
      </div>
      ${alert}
      <ol class="timeline">${items.join('')}</ol>
      <div class="sunday-note">
        <span class="sunday-mark">日</span>
        <div><strong>周日 · 留白</strong><span>${escapeHTML(trip.sunday)}</span></div>
      </div>
      <div class="timeline-foot">${icon('shield')}<span>已为变化留出余量 · ${hasRain || hasTired ? '室内与低强度备选已前置' : '户外与室内保持平衡'}</span></div>
    `;
  }

  function renderWeatherCard(trip) {
    const mount = $('#weatherCard');
    if (!mount) return;
    const weather = getWeather(trip);
    const hourly = buildHourlyWeather(trip, weather);
    const local = getLocalParts(trip.timezone);

    mount.classList.toggle('is-rain', runtime.flags.rain);

    mount.innerHTML = `
      <div class="card-head">
        <div>
          <span class="card-kicker">WEATHER / ${trip.city}</span>
          <h3>天气有小脾气</h3>
        </div>
        <span class="card-chip ${runtime.flags.rain ? 'card-chip--accent' : ''}">${icon(weather.icon)}${weather.label}</span>
      </div>
      <div class="weather-now">
        <div class="weather-icon-large">${icon(weather.icon)}</div>
        <div>
          <div class="weather-temp-line">
            <span class="weather-temp">${Math.round(weather.temp)}</span><sup>°C</sup>
          </div>
          <div class="weather-condition">${weather.label}</div>
          <div class="weather-feels">体感 ${Math.round(weather.feels)}° · 最高 ${weather.high}° / 最低 ${weather.low}°</div>
        </div>
      </div>
      <div class="weather-alert ${weather.alertGood ? 'weather-alert--good' : ''}">
        ${icon(weather.alertGood ? 'shield' : 'rain')}
        <span>${weather.alert}</span>
      </div>
      <div class="weather-hourly">
        ${hourly.map((hour) => `
          <div class="weather-hour ${hour.rain ? 'is-rain' : ''}">
            <span class="weather-hour-icon">${icon(hour.icon)}</span>
            <span class="weather-hour-temp">${hour.temp}°</span>
            <span class="weather-meter" title="降水概率 ${hour.chance}%"><span style="width:${hour.chance}%"></span></span>
            <span>${hour.label}</span>
          </div>
        `).join('')}
      </div>
      <div class="weather-metrics">
        <span>${icon('rain')}降水 ${weather.rainChance}%</span>
        <span>${icon('cloud')}湿度 ${weather.humidity}%</span>
        <span>${icon('wind')}${weather.wind}</span>
        <span class="weather-local-time">当地 ${local.clock}</span>
      </div>
    `;
  }

  function renderTicketsCard(trip, plan, orderView) {
    const mount = $('#ticketsCard');
    if (!mount) return;
    const tickets = ticketViewForPlan(trip, plan, orderView);
    const footText = runtime.flags.soldOut
      ? '候补已自动锁定，后续时段同步顺延。'
      : runtime.flags.delay
        ? '地铁延误已用出租车追回 12 分钟，票务时段已同步。'
        : '全部支持免费退改 · 演示票务';

    mount.innerHTML = `
      <div class="card-head">
        <div>
          <span class="card-kicker">E-TICKETS / ${pad2(tickets.length)}</span>
          <h3>电子票夹</h3>
        </div>
        <span class="card-chip ${runtime.flags.soldOut ? 'card-chip--accent' : 'card-chip--green'}">${tickets.length} 张在手</span>
      </div>
      <div class="ticket-list">
        ${tickets.length ? tickets.map((ticket) => `
          <article class="ticket-stub">
            <div class="ticket-stub-top">
              <span class="ticket-type">${escapeHTML(ticket.type)}</span>
              <span class="ticket-status ${ticket.statusClass}">${escapeHTML(ticket.status)}</span>
            </div>
            <strong class="ticket-name" title="${escapeHTML(ticket.title)}">${escapeHTML(ticket.title)}</strong>
            <div class="ticket-meta">
              <span>${ticket.time}</span>
              <span>·</span>
              <span>${escapeHTML(ticket.area)}</span>
              <span>·</span>
              <span>${ticket.qty} 人</span>
            </div>
            <div class="ticket-stub-bottom">
              <span class="ticket-price">${ticket.price ? formatMoney(ticket.price) : '免费'}${ticket.price ? '<small> 已支付</small>' : ''}</span>
              ${barcode(ticket.code)}
            </div>
          </article>
        `).join('') : '<div class="empty-state">当前没有需要出示的电子票。</div>'}
      </div>
      <div class="ticket-card-foot">${icon('shield')}<span>${footText}</span></div>
    `;
  }

  function renderOrdersCard(trip, orderView) {
    const mount = $('#ordersCard');
    if (!mount) return;
    const rows = orderView.orders.map((order) => {
      const statusClass = order.canceled
        ? 'status-muted'
        : (order.status === '已改签' || order.status === '时段已同步' ? 'status-coral' : '');
      const amount = order.canceled ? `+${formatMoney(order.refund || order.amount)}` : formatMoney(order.amount);
      return `
        <li class="order-row ${order.canceled ? 'is-refund' : ''}">
          <span class="order-icon">${icon(order.icon || 'receipt')}</span>
          <div class="order-main">
            <span class="order-name" title="${escapeHTML(order.product)}">${escapeHTML(order.product)}</span>
            <span class="order-sub">
              <span>${escapeHTML(order.time || '')}</span>
              ${order.isTaxi ? '<span>· 即时补差</span>' : ''}
            </span>
          </div>
          <span class="order-amount">${amount}<span class="order-status ${statusClass}">${escapeHTML(order.status)}</span></span>
        </li>
      `;
    }).join('');

    mount.innerHTML = `
      <div class="card-head">
        <div>
          <span class="card-kicker">ORDERS / ${pad2(orderView.orders.length)}</span>
          <h3>订单账本</h3>
        </div>
        <span class="card-chip ${orderView.refund ? 'card-chip--accent' : ''}">自动退改</span>
      </div>
      <div class="orders-summary">
        <div>
          <span class="orders-summary-label">当前订单</span>
          <div class="orders-total"><small>¥</small>${Number(orderView.paid).toLocaleString('zh-CN')}</div>
        </div>
        <div class="orders-refund">已退<strong>${formatMoney(orderView.refund)}</strong></div>
      </div>
      <ul class="order-list">${rows}</ul>
      <div class="orders-foot">${icon('shield')}<span>退改自动完成 · 演示订单，不产生真实交易</span></div>
    `;
  }

  function renderGuardCard(trip, plan, orderView) {
    const mount = $('#guardCard');
    if (!mount) return;
    const active = activeScenarios();
    const soldDesc = runtime.flags.rain ? '手作余票告急' : '游船 10:30 售罄';
    const commandSupported = !!Recognition;
    const commandLabel = runtime.listening ? '正在听…' : '说出变化';
    const commandHint = !commandSupported
      ? '当前浏览器不支持语音识别，可用上方按钮触发变化。'
      : runtime.listening
        ? '正在听：试着说「下雨了」「票卖完了」「我累了」'
        : '试试说「下雨了」「票卖完了」「地铁延误」「我累了」';

    const scenarioButtons = Object.keys(SCENARIO_META).map((key) => {
      const meta = SCENARIO_META[key];
      const applied = runtime.flags[key];
      const desc = key === 'soldOut' ? soldDesc : meta.desc;
      return `
        <button class="scenario-btn ${applied ? 'is-applied' : ''}" type="button" data-action="scenario" data-scenario="${key}" ${applied ? 'disabled' : ''}>
          <span class="scenario-icon">${icon(meta.icon)}</span>
          <span class="scenario-copy">
            <span class="scenario-name">${meta.title}</span>
            <span class="scenario-desc">${desc}</span>
          </span>
          <span class="scenario-state">${applied ? `${icon('check')}已处理` : '触发'}</span>
        </button>
      `;
    }).join('');

    const log = runtime.events.length ? runtime.events.map((event) => `
      <li class="change-item">
        <span class="change-item-time">${escapeHTML(event.time)}</span>
        <span class="change-item-text"><strong>${escapeHTML(event.title)}</strong>${escapeHTML(event.text)}</span>
      </li>
    `).join('') : '<li class="change-log-empty">等待第一个变化。</li>';

    mount.innerHTML = `
      <div class="guard-top">
        <div class="guard-copy">
          <span class="guard-icon">${icon('shield')}</span>
          <div>
            <span class="card-kicker">LIVE GUARD / 语音自动触发</span>
            <h3>变化来了，怎么接？</h3>
            <p>点一下，或说一句。系统负责重排、退改和解释，你只负责决定要不要变。</p>
          </div>
        </div>
        <div class="guard-actions">
          <button class="btn-mini" type="button" data-action="read-plan">${icon('volume')}读方案</button>
          <button class="btn-mini" type="button" data-action="reset-plan" ${active.length ? '' : 'disabled'}>${icon('reset')}重置变化</button>
        </div>
      </div>
      <div class="guard-body">
        <div>
          <div class="scenario-grid">${scenarioButtons}</div>
          <div class="guard-voice">
            <button class="voice-command-btn ${runtime.listening ? 'is-listening' : ''}" type="button" data-action="voice-command" ${commandSupported ? '' : 'disabled'}>${icon('mic')}${commandLabel}</button>
            <span class="voice-hint">${commandHint}</span>
          </div>
        </div>
        <div class="change-log">
          <div class="change-log-head"><span>CHANGE LOG</span><span>${runtime.events.length} 条</span></div>
          <ul class="change-log-list">${log}</ul>
        </div>
      </div>
    `;
  }

  function renderPlanner() {
    const trip = currentTrip();
    const plan = buildPlan(trip);
    runtime.plan = plan;
    runtime.orderView = buildOrderView(trip, plan);
    if (ui.selectedStop >= plan.stops.length) ui.selectedStop = 0;
    renderMapCard(trip, plan);
    renderItineraryCard(trip, plan);
    renderWeatherCard(trip);
    renderTicketsCard(trip, plan, runtime.orderView);
    renderOrdersCard(trip, runtime.orderView);
    renderGuardCard(trip, plan, runtime.orderView);
  }

  /* ---------------------------------------------------------
     Render: collaboration
     --------------------------------------------------------- */

  function renderList(item) {
    if (item.links && item.links.length) {
      return `<div class="item-links">${icon('layers')}<span>关联</span>${item.links.map((link) => `<span class="tag tag--blue">${escapeHTML(link)}</span>`).join('')}</div>`;
    }
    return '';
  }

  function renderTags(tags) {
    if (!tags || !tags.length) return '';
    return `<div class="item-tags">${tags.map((tag, index) => `<span class="tag ${index % 3 === 1 ? 'tag--coral' : index % 3 === 2 ? 'tag--blue' : ''}">${escapeHTML(tag)}</span>`).join('')}</div>`;
  }

  function renderDiscussionList() {
    return state.project.discussions.map((item) => `
      <li class="discussion-item">
        <span class="discussion-avatar">${escapeHTML(item.initials || '我')}</span>
        <div class="discussion-content">
          <div class="discussion-head">
            <span class="discussion-author">${escapeHTML(item.author)}</span>
            <span class="discussion-time">${escapeHTML(item.time)}</span>
          </div>
          <p class="discussion-text">${escapeHTML(item.text)}</p>
          <div class="item-tags">${(item.tags || []).map((tag) => `<span class="tag">${escapeHTML(tag)}</span>`).join('')}</div>
          ${renderList(item)}
        </div>
      </li>
    `).join('');
  }

  function renderResourceList() {
    return state.project.resources.map((item) => `
      <li class="resource-item">
        <div class="resource-top">
          <span class="resource-type">${icon('book')}${escapeHTML(item.type)}</span>
          ${item.tracked ? `<span class="tracked-badge">${icon('spark')}自动追踪</span>` : ''}
          ${renderTags(item.tags)}
        </div>
        <strong class="resource-title">${escapeHTML(item.title)}</strong>
        <p class="resource-source">${escapeHTML(item.source)}</p>
        <p class="resource-note">${escapeHTML(item.note)}</p>
        ${renderList(item)}
      </li>
    `).join('');
  }

  function renderExperimentList() {
    return state.project.experiments.map((item) => `
      <li class="experiment-item">
        <div class="experiment-top">
          <span class="experiment-code">${icon('flask')}${escapeHTML(item.code)}</span>
          <span class="experiment-status ${escapeHTML(item.statusClass || '')}">${escapeHTML(item.status)}</span>
          ${renderTags(item.tags)}
        </div>
        <strong class="experiment-title">${escapeHTML(item.title)}</strong>
        <p class="experiment-finding">${escapeHTML(item.finding)}</p>
        ${renderList(item)}
      </li>
    `).join('');
  }

  function renderOutputList() {
    return state.project.outputs.map((item) => `
      <li class="output-item">
        <span class="output-file">${escapeHTML(item.type)}</span>
        <div class="output-main">
          <strong class="output-title">${escapeHTML(item.title)}</strong>
          <p class="output-note">${escapeHTML(item.note)}</p>
          <div class="item-tags" style="margin-top:6px">
            <span class="experiment-status ${escapeHTML(item.statusClass || '')}">${escapeHTML(item.status)}</span>
            ${(item.tags || []).map((tag) => `<span class="tag">${escapeHTML(tag)}</span>`).join('')}
          </div>
          ${renderList(item)}
        </div>
        <span class="output-date">${escapeHTML(item.date)}</span>
      </li>
    `).join('');
  }

  function renderCollabPanel() {
    const lists = {
      discussions: renderDiscussionList,
      resources: renderResourceList,
      experiments: renderExperimentList,
      outputs: renderOutputList
    };
    const content = lists[ui.collabTab] ? lists[ui.collabTab]() : '';
    return `<ul class="project-list">${content}</ul>`;
  }

  function renderProjectForm() {
    const tab = ui.collabTab;
    if (tab === 'outputs') {
      return `
        <div class="project-form">
          <button class="form-submit form-submit--wide" type="button" data-action="archive-plan">${icon('save')}<span>归档当前路线为成果</span></button>
          <span class="project-form-note">自动带上行程与变化记录</span>
        </div>
      `;
    }
    const placeholders = {
      discussions: '接着聊：把想法放进来…',
      resources: '粘贴资料标题或链接…',
      experiments: '记录一次观察，例如：15:00 的茶山更安静…'
    };
    const labels = {
      discussions: '补充讨论',
      resources: '收录资料',
      experiments: '记录实验'
    };
    const draft = ui.collabDrafts[tab] || '';
    return `
      <form class="project-form" id="collabForm" autocomplete="off">
        <label class="sr-only" for="collabInput">${labels[tab]}</label>
        <input class="inline-input" id="collabInput" type="text" value="${escapeHTML(draft)}" placeholder="${placeholders[tab]}" maxlength="280">
        <button class="form-submit" type="submit" aria-label="${labels[tab]}" title="${labels[tab]}">${icon('arrow')}</button>
      </form>
    `;
  }

  function renderProjectCard() {
    const mount = $('#projectCard');
    if (!mount) return;
    const project = state.project;
    const counts = {
      discussions: project.discussions.length,
      resources: project.resources.length,
      experiments: project.experiments.length,
      outputs: project.outputs.length
    };
    const tabs = Object.keys(TAB_META).map((key) => {
      const meta = TAB_META[key];
      const selected = ui.collabTab === key;
      return `
        <button class="project-tab" type="button" role="tab" id="tab-${key}" aria-selected="${selected}" aria-controls="collabPanel" tabindex="${selected ? '0' : '-1'}" data-action="collab-tab" data-tab="${key}">
          ${icon(meta.icon)}
          <span>${meta.label}</span>
          <span class="tab-count">${counts[key]}</span>
        </button>
      `;
    }).join('');

    mount.innerHTML = `
      <div class="project-head">
        <div>
          <span class="project-kicker">ACTIVE PROJECT / 本机草稿</span>
          <h3 class="project-title">${escapeHTML(project.name)}<span>${escapeHTML(project.issue)}</span></h3>
          <p class="project-goal">${escapeHTML(project.goal)}</p>
        </div>
        <div class="project-team">
          <div class="avatar-stack" aria-label="协作者">
            ${project.team.map((member) => `<span class="avatar">${escapeHTML(member)}</span>`).join('')}
          </div>
          <span class="team-note">${project.team.length} 人在线协作 · 讨论与实验已关联</span>
        </div>
      </div>
      <div class="project-tabs" role="tablist" aria-label="项目内容">
        ${tabs}
      </div>
      <div class="project-panel" id="collabPanel" role="tabpanel" aria-labelledby="tab-${ui.collabTab}">
        ${renderCollabPanel()}
      </div>
      ${renderProjectForm()}
    `;
  }

  function renderCollabSummary() {
    const mount = $('#collabSummary');
    if (!mount) return;
    const project = state.project;
    const counts = projectCounts();
    const pending = pendingOutput();
    const lastTracked = project.lastTracked;
    const tags = topProjectTags(5);
    const queueLength = project.trackerQueue.length;
    const left = Math.max(queueLength - project.trackerIndex, 0);
    const trackingOn = project.autoTrack;

    const paragraphs = [
      `<p>《${escapeHTML(project.name)}》${escapeHTML(project.issue)} 已汇集 <strong>${counts.discussions} 条讨论、${counts.resources} 份资料、${counts.experiments} 条实验记录</strong>，沉淀出 ${counts.outputs} 项成果。</p>`,
      `<p>当前主线是<strong>先保室内备选，再留户外弹性</strong>。${pending ? `下一步：把「${escapeHTML(pending.title)}」补上本周雨情验证，再归档为下一版。` : '下一步：把当前路线归档为一项新成果。'}</p>`
    ];

    mount.innerHTML = `
      <div class="summary-doc"><span>AUTO SUMMARY / 本机草稿</span></div>
      <h3 class="summary-title">四条线，正在收拢。</h3>
      <div class="summary-paragraphs">${paragraphs.join('')}</div>
      <div class="summary-chain" aria-label="项目关联链">
        <div class="chain-node"><span class="chain-count">${counts.discussions}</span><span>讨论</span></div>
        <div class="chain-node"><span class="chain-count">${counts.resources}</span><span>资料</span></div>
        <div class="chain-node"><span class="chain-count">${counts.experiments}</span><span>实验</span></div>
        <div class="chain-node"><span class="chain-count">${counts.outputs}</span><span>成果</span></div>
      </div>
      <div class="summary-tags" aria-label="项目高频标签">
        ${tags.map((tag, index) => `<span class="tag ${index % 3 === 1 ? 'tag--coral' : index % 3 === 2 ? 'tag--blue' : ''}">#${escapeHTML(tag)}</span>`).join('')}
      </div>
      <div class="summary-tracker">
        <div class="tracker-label">
          <strong>自动追踪更多信息</strong>
          <span>${trackingOn ? (left ? `雷达开启 · 每 18 秒扩展一条 · 还剩 ${left} 条` : '演示队列已追踪完') : `雷达暂停 · 已追踪 ${project.trackerIndex}/${queueLength}`}</span>
        </div>
        <button class="switch" type="button" role="switch" aria-checked="${trackingOn}" aria-label="自动追踪更多信息" data-action="toggle-track">
          <span class="switch-track"><span class="switch-thumb"></span></span>
        </button>
      </div>
      ${lastTracked ? `<div class="tracker-latest">${icon('spark')}<span>最近自动追踪到「${escapeHTML(lastTracked.title)}」，${lastTracked.time ? `于 ${lastTracked.time} ` : ''}并入资料库。</span></div>` : ''}
      <div class="summary-actions">
        <button class="btn-mini btn-mini--dark" type="button" data-action="track-now" ${left ? '' : 'disabled'}>${icon('spark')}立即追踪一次</button>
        <button class="btn-mini" type="button" data-action="read-project-summary">${icon('volume')}听摘要</button>
      </div>
      <div class="summary-foot">自动摘要基于本机项目内容生成，仅作演示。信息雷达的每条新增都会进入资料库，不会覆盖原记录。</div>
    `;
  }

  function renderCollab(options = {}) {
    const snapshot = options.preserveFocus ? focusSnapshot() : null;
    renderProjectCard();
    renderCollabSummary();
    if (snapshot) restoreFocus(snapshot);
  }

  function addCollabItem() {
    const tab = ui.collabTab;
    if (tab === 'outputs') return;
    const input = $('#collabInput');
    const value = input ? input.value.trim() : '';
    if (!value) {
      toast('写点什么再发送。');
      return;
    }

    if (tab === 'discussions') {
      state.project.discussions.unshift({
        id: uid('d'),
        initials: '我',
        author: '你',
        time: '刚刚',
        text: value,
        tags: ['新补充'],
        links: ['项目主线']
      });
    } else if (tab === 'resources') {
      const urlMatch = value.match(/https?:\/\/\S+/);
      const title = urlMatch ? (value.replace(urlMatch[0], '').trim() || urlMatch[0]) : value;
      state.project.resources.unshift({
        id: uid('r'),
        title,
        source: urlMatch ? urlMatch[0] : '手动收录',
        type: '资料',
        note: '刚刚收录，等待整理。',
        tags: ['手动'],
        links: ['项目主线'],
        tracked: false
      });
    } else if (tab === 'experiments') {
      state.project.experiments.unshift({
        id: uid('e'),
        code: `EXP-${String(state.project.experiments.length + 1).padStart(2, '0')}`,
        title: value,
        status: '记录中',
        statusClass: 'is-new',
        finding: '刚刚记录，等待更多样本。',
        time: monthDay(),
        tags: ['新记录'],
        links: ['项目主线']
      });
    }

    ui.collabDrafts[tab] = '';
    saveStore();
    renderCollab();
    const newInput = $('#collabInput');
    if (newInput) newInput.focus();
    toast('已同步到项目，信息总结已更新。');
  }

  function archiveCurrentPlan() {
    const trip = currentTrip();
    const plan = runtime.plan || buildPlan(trip);
    const orderView = runtime.orderView || buildOrderView(trip, plan);
    const version = `v0.${state.project.outputs.length + 2}`;
    const flags = activeFlagLabels();
    const output = {
      id: uid('o'),
      title: `动态路线快照 ${version}`,
      type: '快照',
      status: '已归档',
      statusClass: '',
      note: `${trip.city} · ${plan.stops.length} 站${flags.length ? ` · ${flags.join(' / ')}` : ''} · 当前订单 ${formatMoney(orderView.paid)}`,
      date: monthDay(),
      tags: ['动态方案', ...flags],
      links: [`行程 · ${trip.city}`]
    };
    state.project.outputs.unshift(output);
    ui.collabTab = 'outputs';
    saveStore();
    renderCollab();
    const selectedTab = $('.project-tab[aria-selected="true"]');
    if (selectedTab) selectedTab.focus();
    toast('已归档为项目成果，关联当前行程与变化记录。');
  }

  /* ---------------------------------------------------------
     Render: subjective signals
     --------------------------------------------------------- */

  function currentMood() {
    return MOODS.find((mood) => mood.id === state.wellbeing.mood) || MOODS[0];
  }

  function lastHistoryRecord() {
    const history = state.wellbeing.history;
    return history.length ? history[history.length - 1] : null;
  }

  function sparklineMarkup(history) {
    if (!history.length) {
      return '<div class="empty-state">还没有能量记录。按下「记录此刻」，第一条轨迹就会出现在这里。</div>';
    }
    const width = 340;
    const height = 128;
    const pad = { left: 18, right: 14, top: 18, bottom: 28 };
    const innerW = width - pad.left - pad.right;
    const innerH = height - pad.top - pad.bottom;
    const points = history.map((record, index) => ({
      x: history.length === 1 ? pad.left + innerW / 2 : pad.left + (innerW * index) / (history.length - 1),
      y: pad.top + innerH - (clamp(Number(record.energy), 0, 100) / 100) * innerH
    }));
    const line = points.map((point, index) => `${index === 0 ? 'M' : 'L'}${point.x.toFixed(1)} ${point.y.toFixed(1)}`).join(' ');
    const area = `${line} L${points[points.length - 1].x.toFixed(1)} ${(height - pad.bottom).toFixed(1)} L${points[0].x.toFixed(1)} ${(height - pad.bottom).toFixed(1)} Z`;
    const first = history[0];
    const last = history[history.length - 1];

    return `
      <svg class="sparkline" viewBox="0 0 ${width} ${height}" aria-hidden="true">
        <defs>
          <linearGradient id="sparkFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stop-color="#df6845" stop-opacity=".28"></stop>
            <stop offset="1" stop-color="#df6845" stop-opacity="0"></stop>
          </linearGradient>
        </defs>
        <path class="spark-grid" d="M${pad.left} ${pad.top + innerH * 0.25}H${width - pad.right}M${pad.left} ${pad.top + innerH * 0.5}H${width - pad.right}M${pad.left} ${pad.top + innerH * 0.75}H${width - pad.right}"></path>
        <path class="spark-area" d="${area}"></path>
        <path class="spark-line" d="${line}"></path>
        ${points.map((point) => `<circle class="spark-dot" cx="${point.x.toFixed(1)}" cy="${point.y.toFixed(1)}" r="3.3"></circle>`).join('')}
        <text class="spark-label" x="${pad.left}" y="${height - 6}">${escapeHTML(first.time || '开始')}</text>
        <text class="spark-label" x="${width - pad.right}" y="${height - 6}" text-anchor="end">${escapeHTML(last.time || '现在')}</text>
        <text class="spark-label" x="${width - pad.right}" y="${pad.top - 3}" text-anchor="end">${escapeHTML(String(last.energy))}%</text>
      </svg>
    `;
  }

  function buildInsights() {
    const history = state.wellbeing.history;
    const first = history[0];
    const last = history[history.length - 1];
    const insights = [];
    const applied = activeScenarios();

    if (last) {
      const diff = last.energy - first.energy;
      if (diff <= -8 || last.energy < 55) {
        insights.push({
          icon: 'pulse',
          title: '午后能量回落',
          text: `从 ${first.energy}% 到 ${last.energy}%，能量下降 ${Math.max(Math.abs(diff), 0)} 分。高强度项目放在上午，下午留一段室内留白，会比多赶一个点更稳。`
        });
      } else if (last.energy >= 75) {
        insights.push({
          icon: 'pulse',
          title: '精力余量充足',
          text: `最近一次记录是 ${last.energy}%。可以把最想去的户外点留在光线最好的时段。`
        });
      } else {
        insights.push({
          icon: 'pulse',
          title: '能量节奏平稳',
          text: `最近一次记录是 ${last.energy}%。当前路线强度与你的状态大致匹配，继续观察即可。`
        });
      }
    } else {
      insights.push({
        icon: 'pulse',
        title: '还没有能量记录',
        text: '记录一次当下状态，路线才能知道下午该留白，还是该多走一站。'
      });
    }

    if (state.wellbeing.crowd <= 45) {
      insights.push({
        icon: 'users',
        title: '避峰倾向明显',
        text: `人群耐受度 ${state.wellbeing.crowd}%，低于中间值。优先保留室内备选和可替换的候补班次，比硬挤热门时段更适合你。`
      });
    } else if (state.wellbeing.crowd >= 70) {
      insights.push({
        icon: 'users',
        title: '愿意为热闹多走一点',
        text: `人群耐受度 ${state.wellbeing.crowd}%。可以接受适度排队，但仍建议给热门点留出 20 分钟弹性。`
      });
    } else {
      insights.push({
        icon: 'users',
        title: '人群耐受度居中',
        text: `当前耐受度 ${state.wellbeing.crowd}%。不排斥排队，但在路线里保留一个可退的室内备选更安心。`
      });
    }

    if (!applied.length) {
      insights.push({
        icon: 'layers',
        title: '先观察，再决定',
        text: '你还没有触发变化。系统会先把备选放在手边，而不是替你立刻改动路线。'
      });
    } else {
      insights.push({
        icon: 'layers',
        title: `已响应 ${applied.length} 类变化`,
        text: `已处理：${activeFlagLabels().join('、')}。你更愿意在变化刚冒头时，就看到一条可以落地的替代方案。`
      });
    }

    return insights.slice(0, 3);
  }

  function renderCheckinCard() {
    const mount = $('#checkinCard');
    if (!mount) return;
    const current = state.wellbeing;
    const last = lastHistoryRecord();
    const mood = currentMood();

    mount.innerHTML = `
      <div class="card-head">
        <div>
          <span class="card-kicker">CHECK-IN / NOW</span>
          <h3>此刻的你</h3>
        </div>
        <span class="card-chip">${icon(mood.icon)}${mood.label}</span>
      </div>
      <p class="checkin-now">${last ? `最近一次记录：${escapeHTML(last.time)} · ${escapeHTML(last.label)} · 能量 ${last.energy}%` : '还没有记录，先感受一下此刻。'}</p>
      <form id="checkinForm">
        <div class="mood-grid" role="group" aria-label="此刻心情">
          ${MOODS.map((item) => `
            <button class="mood-btn" type="button" data-action="set-mood" data-mood="${item.id}" aria-pressed="${item.id === current.mood}" title="${item.label}">
              <span class="mood-icon">${icon(item.icon)}</span>
              <span class="mood-label">${item.label}</span>
            </button>
          `).join('')}
        </div>
        <div class="slider-row">
          <div class="slider-head"><label for="energyRange">能量</label><output id="energyOut" for="energyRange">${current.energy}%</output></div>
          <input class="range" id="energyRange" type="range" min="0" max="100" step="1" value="${current.energy}" aria-label="能量">
        </div>
        <div class="slider-row">
          <div class="slider-head"><label for="crowdRange">人群耐受</label><output id="crowdOut" for="crowdRange">${current.crowd}%</output></div>
          <input class="range" id="crowdRange" type="range" min="0" max="100" step="1" value="${current.crowd}" aria-label="人群耐受">
        </div>
        <button class="checkin-submit" type="submit">记录此刻</button>
      </form>
      <p class="checkin-note">不需要登录，只保存在此浏览器。状态只用于给路线建议，不会替你做决定。</p>
    `;
  }

  function renderPulseCard() {
    const mount = $('#pulseCard');
    if (!mount) return;
    const history = state.wellbeing.history;
    const last = lastHistoryRecord();
    const average = history.length
      ? Math.round(history.reduce((total, record) => total + Number(record.energy), 0) / history.length)
      : 0;
    const current = last ? last.energy : 0;
    const trend = history.length > 1 ? current - history[0].energy : 0;

    mount.innerHTML = `
      <div class="card-head">
        <div>
          <span class="card-kicker">STATE TRACE / LOCAL</span>
          <h3>能量轨迹</h3>
        </div>
        <span class="card-chip">${history.length} 次记录</span>
      </div>
      ${sparklineMarkup(history)}
      <div class="pulse-stats">
        <div class="pulse-stat"><strong>${average}</strong><span>平均能量</span></div>
        <div class="pulse-stat"><strong>${current}</strong><span>当前能量</span></div>
        <div class="pulse-stat"><strong>${trend > 0 ? '+' : ''}${trend}</strong><span>较首次变化</span></div>
      </div>
      <p class="pulse-caption">${history.length > 1 && trend <= -8 ? `能量在 ${history[0].time} 到 ${last.time} 之间回落了 ${Math.abs(trend)} 分。这个信号已经进入路线建议。` : '能量曲线会参与路线建议，但不会替你自动决定。每条记录只留在本机。'}</p>
    `;
  }

  function renderInsightCard() {
    const mount = $('#insightCard');
    if (!mount) return;
    const insights = buildInsights();
    const last = lastHistoryRecord();
    const low = state.wellbeing.energy <= 55 || ['tired', 'anxious'].includes(state.wellbeing.mood);
    const cta = low ? '按状态调轻路线' : '当前节奏已匹配';

    mount.innerHTML = `
      <div class="card-head">
        <div>
          <span class="card-kicker">OBSERVATIONS / ${last ? 'LIVE' : 'EMPTY'}</span>
          <h3>自动观察</h3>
        </div>
        <span class="card-chip">${icon('pulse')}模式判断</span>
      </div>
      <ul class="insight-list">
        ${insights.map((insight) => `
          <li class="insight-item">
            <span class="insight-badge">${icon(insight.icon)}</span>
            <div class="insight-text">
              <strong>${escapeHTML(insight.title)}</strong>
              <p>${escapeHTML(insight.text)}</p>
            </div>
          </li>
        `).join('')}
      </ul>
      <button class="insight-action" type="button" data-action="adapt-state">${escapeHTML(cta)}</button>
      <p class="insight-note">这是基于本机记录的模式判断，不是心理诊断，也不会覆盖你的选择。</p>
    `;
  }

  function renderBehaviorCard() {
    const mount = $('#behaviorCard');
    if (!mount) return;
    const labels = { auto: '自动', manual: '手动', voice: '语音', choice: '选择' };
    const kindClass = { auto: '', manual: 'kind-manual', voice: 'kind-voice', choice: 'kind-choice' };
    const logs = state.wellbeing.behaviorLog;

    mount.innerHTML = `
      <div class="behavior-head">
        <div>
          <span class="card-kicker">BEHAVIOUR LOG / AUXILIARY WORK</span>
          <h3>主观行为轨迹</h3>
          <p>自动动作与主动选择混在一起，才看得出你真正的偏好。</p>
        </div>
        <div class="behavior-actions">
          <button class="btn-mini" type="button" data-action="clear-behavior">${icon('reset')}清空轨迹</button>
        </div>
      </div>
      <ul class="behavior-list">
        ${logs.length ? logs.slice(0, 10).map((log) => `
          <li class="behavior-item">
            <span class="behavior-kind ${kindClass[log.kind] || ''}">${labels[log.kind] || '自动'}</span>
            <span class="behavior-text">${escapeHTML(log.text)}</span>
            <span class="behavior-time">${escapeHTML(log.time)}</span>
          </li>
        `).join('') : '<li class="behavior-empty">还没有轨迹。触发一次变化、记录一次状态或说一句话，这里就会留下你的选择。</li>'}
      </ul>
    `;
  }

  function renderWellbeing() {
    renderCheckinCard();
    renderPulseCard();
    renderInsightCard();
    renderBehaviorCard();
  }

  function recordCheckin() {
    const mood = currentMood();
    const energy = Number(state.wellbeing.energy);
    const crowd = Number(state.wellbeing.crowd);
    state.wellbeing.history.push({
      time: nowClock(),
      energy,
      crowd,
      mood: mood.id,
      label: mood.label
    });
    if (state.wellbeing.history.length > 12) state.wellbeing.history.shift();

    logBehavior(`记录状态：${mood.label} · 能量 ${energy}%`, 'choice');
    saveStore();
    renderWellbeing();

    const followUp = energy <= 55 || ['tired', 'anxious'].includes(mood.id)
      ? '能量偏低，我会把下午的节奏放松一点。'
      : '当前节奏还合适，路线可以继续。';
    announce(`已记录：${mood.label}，能量 ${energy}%。${followUp}`);
    toast('状态已记录，自动观察已更新。');
  }

  function adaptToState() {
    const lower = state.wellbeing.energy <= 55 || ['tired', 'anxious'].includes(state.wellbeing.mood);
    if (!lower) {
      toast('当前能量还不错，先保留原来的节奏。');
      return;
    }
    if (runtime.flags.tired) {
      toast('已经按低强度安排过了，下午不用再赶。');
      return;
    }
    applyScenario('tired', 'wellbeing', { scroll: true });
  }

  function clearBehavior() {
    const confirmed = window.confirm('清空这块浏览器里的状态记录与行为轨迹？此操作不会影响项目和行程。');
    if (!confirmed) return;
    state.wellbeing.history = [];
    state.wellbeing.behaviorLog = [];
    saveStore();
    renderWellbeing();
    toast('本机状态记录已清空。');
  }

  /* ---------------------------------------------------------
     Render: local learning
     --------------------------------------------------------- */

  function localPack() {
    return LOCAL_PACKS[state.localeDest] || LOCAL_PACKS.london;
  }

  function localGreeting(pack) {
    const hour = getLocalParts(pack.timezone).hour;
    if (hour < 12) return pack.greeting.morning;
    if (hour < 18) return pack.greeting.afternoon;
    return pack.greeting.evening;
  }

  function nextCourse(pack) {
    const local = getLocalParts(pack.timezone);
    const nowMinutes = local.hour * 60 + local.minute;
    let best = null;
    pack.course.rows.forEach((row, index) => {
      let delta = (row.weekday - local.weekday + 7) % 7;
      const minutes = toMinutes(row.time);
      if (delta === 0 && minutes <= nowMinutes) delta = 7;
      const candidate = { ...row, index, delta, minutes };
      if (
        !best ||
        candidate.delta < best.delta ||
        (candidate.delta === best.delta && candidate.minutes < best.minutes)
      ) {
        best = candidate;
      }
    });
    return best;
  }

  function renderLocalSwitch() {
    const mount = $('#localSwitch');
    if (!mount) return;
    mount.innerHTML = Object.keys(LOCAL_PACKS).map((id) => {
      const pack = LOCAL_PACKS[id];
      const active = id === state.localeDest;
      return `
        <button class="local-btn" type="button" data-action="local-dest" data-dest="${id}" aria-pressed="${active}">
          <span class="local-btn-code">${pack.short}</span>
          <span class="local-btn-name">${pack.name}</span>
        </button>
      `;
    }).join('');
  }

  function renderLocalContext() {
    const mount = $('#localContext');
    if (!mount) return;
    const pack = localPack();
    const local = getLocalParts(pack.timezone);
    mount.innerHTML = `
      <div class="local-context-grid">
        <div class="context-cell"><span class="context-label">LOCAL TIME</span><span class="context-value context-value--highlight">${local.clock}</span></div>
        <div class="context-cell"><span class="context-label">TIMEZONE</span><span class="context-value">${escapeHTML(pack.timezone)}</span></div>
        <div class="context-cell"><span class="context-label">CURRENCY</span><span class="context-value">${escapeHTML(pack.currency)}</span></div>
        <div class="context-cell"><span class="context-label">DATE FORMAT</span><span class="context-value">${escapeHTML(pack.dateFormat)}</span></div>
        <div class="context-cell"><span class="context-label">TERM</span><span class="context-value">${escapeHTML(pack.course.label)}</span></div>
        <div class="context-cell"><span class="context-label">CAMPUS WIFI</span><span class="context-value">${escapeHTML(pack.wifi)}</span></div>
      </div>
    `;
  }

  function renderLanguageCard() {
    const mount = $('#languageCard');
    if (!mount) return;
    const pack = localPack();
    const greeting = localGreeting(pack);
    mount.innerHTML = `
      <div class="card-head">
        <div>
          <span class="card-kicker">LANGUAGE / ${escapeHTML(pack.langLabel)}</span>
          <h3>${escapeHTML(greeting)}，先会说这四句。</h3>
        </div>
        <span class="card-chip card-chip--accent">${escapeHTML(pack.nativeName)}</span>
      </div>
      <div class="phrase-list">
        ${pack.phrases.map((phrase, index) => `
          <div class="phrase-row">
            <div class="phrase-copy">
              <span class="phrase-context">${escapeHTML(phrase.context)}</span>
              <p class="phrase-text" lang="${escapeHTML(pack.lang)}">${escapeHTML(phrase.text)}</p>
              ${phrase.roman ? `<span class="phrase-translation">${escapeHTML(phrase.roman)}</span>` : ''}
              <span class="phrase-translation">${escapeHTML(phrase.translation)}</span>
            </div>
            <button class="speak-btn" type="button" data-action="speak-phrase" data-dest="${pack.id}" data-index="${index}" aria-label="听发音：${escapeHTML(phrase.text)}" title="听当地发音">${icon('volume')}</button>
          </div>
        `).join('')}
      </div>
      <div class="phrase-foot">${icon('mic')}<span>点击小喇叭 · 按 ${pack.phraseRate.toFixed(2).replace(/0$/, '')}× 慢速示范 · 声音来自系统语音包</span></div>
    `;
  }

  function renderCourseCard() {
    const mount = $('#courseCard');
    if (!mount) return;
    const pack = localPack();
    const next = nextCourse(pack);
    mount.innerHTML = `
      <div class="card-head">
        <div>
          <span class="card-kicker">COURSE / ${escapeHTML(pack.short)}</span>
          <h3>${escapeHTML(pack.course.heading)}</h3>
        </div>
        <span class="card-chip">本周课表</span>
      </div>
      <span class="course-week">${icon('course')}${escapeHTML(pack.course.label)}</span>
      <div class="course-list">
        ${pack.course.rows.map((row) => {
          const isNext = next && row.weekday === next.weekday && row.time === next.time;
          return `
            <div class="course-row ${isNext ? 'is-next' : ''}">
              <span class="course-day">${escapeHTML(row.day)}</span>
              <span class="course-time">${row.time}</span>
              <span class="course-name">${escapeHTML(row.name)}${isNext ? '<span class="next-badge">下一节</span>' : ''}</span>
              <span class="course-format">${escapeHTML(row.format)}</span>
            </div>
          `;
        }).join('')}
      </div>
      <div class="course-assessment">
        <span>考核方式</span>
        <p>${escapeHTML(pack.course.assessment)}</p>
      </div>
      <p class="course-note">${escapeHTML(pack.course.note)}</p>
    `;
  }

  function renderDeviceCard() {
    const mount = $('#deviceCard');
    if (!mount) return;
    const width = window.innerWidth;
    const height = window.innerHeight;
    const ratio = Number(window.devicePixelRatio || 1);
    const coarse = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
    mount.innerHTML = `
      <div class="card-head">
        <div>
          <span class="card-kicker">DEVICE / THIS SCREEN</span>
          <h3>先适配这块屏幕。</h3>
        </div>
        <span class="card-chip">${state.lowData ? '轻量模式' : '本机'}</span>
      </div>
      <div class="device-grid">
        <div class="device-cell"><span class="device-label">VIEWPORT</span><span class="device-value">${width} × ${height}</span></div>
        <div class="device-cell"><span class="device-label">SYSTEM LANGUAGE</span><span class="device-value">${escapeHTML(navigator.language || '未知')}</span></div>
        <div class="device-cell"><span class="device-label">PIXEL RATIO</span><span class="device-value">${ratio.toFixed(2).replace(/\.00$/, '')}×</span></div>
        <div class="device-cell"><span class="device-label">POINTER</span><span class="device-value">${coarse ? '触控优先' : '键盘 / 鼠标'}</span></div>
      </div>
      <ul class="adapt-list">
        <li class="adapt-item">${icon('check')}<span>窄屏自动重排为单列，触控目标与阅读顺序一起保留。</span></li>
        <li class="adapt-item">${icon('check')}<span>界面保持中文；学习内容切到 ${escapeHTML(localPack().langLabel)} 的当地表达。</span></li>
        <li class="adapt-item">${icon('check')}<span>系统字体与本地图标，无外部字体请求。</span></li>
      </ul>
    `;
  }

  function renderNetworkCard() {
    const mount = $('#networkCard');
    if (!mount) return;
    const pack = localPack();
    const connection = getConnectionInfo();
    const mode = state.lowData ? '轻量' : '标准';
    const statusLabel = connection.online ? (state.lowData ? '轻量' : '在线') : '离线';
    const chipClass = !connection.online ? 'card-chip--accent' : state.lowData ? 'card-chip--green' : '';

    mount.innerHTML = `
      <div class="card-head">
        <div>
          <span class="card-kicker">NETWORK / ${connection.online ? 'ONLINE' : 'OFFLINE'}</span>
          <h3>弱网时，先把重要的留下。</h3>
        </div>
        <span class="card-chip ${chipClass}">${icon(connection.online ? (state.lowData ? 'download' : 'wifi') : 'wifi-off')}${statusLabel}</span>
      </div>
      <div class="network-stats">
        <div class="network-stat"><span>STATUS</span><strong>${connection.online ? '在线' : '离线'}</strong></div>
        <div class="network-stat"><span>CONNECTION</span><strong>${escapeHTML(connection.effectiveType || '浏览器未提供')}</strong></div>
        <div class="network-stat"><span>MODE</span><strong>${mode}</strong></div>
      </div>
      <ul class="network-plan">
        <li class="network-line">${icon('check')}<span>整个页面没有外部字体、图片、脚本或地图瓦片请求。</span></li>
        <li class="network-line">${icon('check')}<span>地图与路线都是本地矢量数据；断网也能读行程、票夹与订单。</span></li>
        <li class="network-line">${icon('check')}<span>低数据模式关闭动效、颗粒纹理与非关键装饰层。</span></li>
      </ul>
      <div class="network-chips">
        <span class="network-chip">${icon('wifi')}${escapeHTML(pack.wifi)}</span>
        ${pack.apps.map((app) => `<span class="network-chip">${escapeHTML(app)}</span>`).join('')}
      </div>
      <button class="lowdata-toggle" type="button" data-action="toggle-lowdata" aria-pressed="${state.lowData}">${icon('download')}${state.lowData ? '关闭低数据模式' : '开启低数据模式'}</button>
    `;
  }

  function renderLocal() {
    renderLocalSwitch();
    renderLocalContext();
    renderLanguageCard();
    renderCourseCard();
    renderDeviceCard();
    renderNetworkCard();
  }

  /* ---------------------------------------------------------
     Misc actions + global UI
     --------------------------------------------------------- */

  function toast(message) {
    const node = $('#toast');
    if (!node) return;
    node.textContent = message;
    node.classList.add('is-visible');
    if (toast.timer) window.clearTimeout(toast.timer);
    toast.timer = window.setTimeout(() => {
      node.classList.remove('is-visible');
    }, 3200);
  }

  function speakPhrase(destinationId, index) {
    const pack = LOCAL_PACKS[destinationId];
    if (!pack || !pack.phrases[index]) return;
    const phrase = pack.phrases[index];
    speakNow(phrase.text, { lang: pack.lang, rate: pack.phraseRate });
  }

  function readProjectSummary() {
    speakNow(projectSummarySpeech(), { rate: 1.02, label: '项目摘要' });
  }

  function showInitialVoice() {
    if (!speech.supported) return;
    waitForVoices().then(() => {
      if (!state.voiceAuto) return;
      window.setTimeout(() => {
        if (!state.voiceAuto) return;
        announce(buildWelcomeSpeech());
      }, 650);
    });
  }

  /* ---------------------------------------------------------
     Event wiring
     --------------------------------------------------------- */

  function handleClick(event) {
    const actionEl = event.target.closest('[data-action]');
    if (!actionEl) return;
    const action = actionEl.dataset.action;

    if (action === 'switch-trip') {
      switchTrip(actionEl.dataset.trip, 'manual');
      return;
    }

    if (action === 'select-stop') {
      const index = Number(actionEl.dataset.index);
      if (!Number.isFinite(index)) return;
      ui.selectedStop = index;
      renderPlanner();
      const pin = document.querySelector(`.map-pin[data-index="${index}"]`);
      if (pin) pin.focus();
      return;
    }

    if (action === 'scenario') {
      applyScenario(actionEl.dataset.scenario, 'manual');
      return;
    }

    if (action === 'reset-plan') {
      resetPlan('manual');
      return;
    }

    if (action === 'read-plan') {
      speakPlan();
      return;
    }

    if (action === 'voice-command') {
      startVoiceCommand();
      return;
    }

    if (action === 'collab-tab') {
      ui.collabTab = actionEl.dataset.tab;
      renderCollab();
      const activeTab = document.querySelector('.project-tab[aria-selected="true"]');
      if (activeTab) activeTab.focus();
      return;
    }

    if (action === 'toggle-track') {
      state.project.autoTrack = !state.project.autoTrack;
      saveStore();
      renderCollab();
      toast(state.project.autoTrack ? '自动追踪已开启，信息雷达继续扫描。' : '自动追踪已暂停，仍可手动追踪。');
      return;
    }

    if (action === 'track-now') {
      trackNext(true);
      return;
    }

    if (action === 'read-project-summary') {
      readProjectSummary();
      return;
    }

    if (action === 'archive-plan') {
      archiveCurrentPlan();
      return;
    }

    if (action === 'set-mood') {
      state.wellbeing.mood = actionEl.dataset.mood;
      saveStore();
      renderWellbeing();
      const selectedMood = document.querySelector(`.mood-btn[data-mood="${actionEl.dataset.mood}"]`);
      if (selectedMood) selectedMood.focus();
      return;
    }

    if (action === 'adapt-state') {
      adaptToState();
      return;
    }

    if (action === 'clear-behavior') {
      clearBehavior();
      return;
    }

    if (action === 'local-dest') {
      switchLocalDestination(actionEl.dataset.dest);
      return;
    }

    if (action === 'speak-phrase') {
      speakPhrase(actionEl.dataset.dest, Number(actionEl.dataset.index));
      return;
    }

    if (action === 'toggle-lowdata') {
      setLowData(!state.lowData);
      return;
    }

    if (action === 'clear-data') {
      const confirmed = window.confirm('清除本机保存的行程偏好、协作内容与状态记录？页面会重新加载。');
      if (!confirmed) return;
      try {
        localStorage.removeItem(STORE_KEY);
      } catch (error) {
        /* ignore */
      }
      window.location.reload();
    }
  }

  function handleSubmit(event) {
    if (event.target.id === 'checkinForm') {
      event.preventDefault();
      recordCheckin();
      return;
    }
    if (event.target.id === 'collabForm') {
      event.preventDefault();
      addCollabItem();
    }
  }

  function handleInput(event) {
    if (event.target.id === 'energyRange') {
      state.wellbeing.energy = Number(event.target.value);
      const output = $('#energyOut');
      if (output) output.textContent = `${state.wellbeing.energy}%`;
      return;
    }
    if (event.target.id === 'crowdRange') {
      state.wellbeing.crowd = Number(event.target.value);
      const output = $('#crowdOut');
      if (output) output.textContent = `${state.wellbeing.crowd}%`;
      return;
    }
    if (event.target.id === 'collabInput') {
      ui.collabDrafts[ui.collabTab] = event.target.value;
    }
  }

  function handleChange(event) {
    if (event.target.id === 'energyRange' || event.target.id === 'crowdRange') {
      saveStore();
    }
  }

  function handleTabKeys(event) {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    const tab = event.target.closest('.project-tab');
    if (!tab) return;
    event.preventDefault();
    const keys = Object.keys(TAB_META);
    const currentIndex = keys.indexOf(tab.dataset.tab);
    const direction = event.key === 'ArrowRight' ? 1 : -1;
    const nextKey = keys[(currentIndex + direction + keys.length) % keys.length];
    ui.collabTab = nextKey;
    renderCollab();
    const nextTab = document.querySelector('.project-tab[aria-selected="true"]');
    if (nextTab) nextTab.focus();
  }

  function bindEvents() {
    document.addEventListener('click', handleClick);
    document.addEventListener('submit', handleSubmit);
    document.addEventListener('input', handleInput);
    document.addEventListener('change', handleChange);
    document.addEventListener('keydown', handleTabKeys);
    document.addEventListener('pointerdown', unlockSpeech, true);
    document.addEventListener('keydown', unlockSpeech, true);

    const voiceToggle = $('#voiceToggle');
    if (voiceToggle) voiceToggle.addEventListener('click', toggleVoiceAuto);

    const voiceStop = $('#voiceStop');
    if (voiceStop) voiceStop.addEventListener('click', stopSpeech);

    const heroSummaryBtn = $('#heroSummaryBtn');
    if (heroSummaryBtn) heroSummaryBtn.addEventListener('click', speakPlan);

    const footerVoiceBtn = $('#footerVoiceBtn');
    if (footerVoiceBtn) footerVoiceBtn.addEventListener('click', speakPlan);

    window.addEventListener('online', () => {
      renderEnvBadge();
      renderLocal();
      toast('网络恢复了。当前页面一直是离线可读的。');
    });
    window.addEventListener('offline', () => {
      renderEnvBadge();
      renderLocal();
      toast('已离线：行程、地图、票夹与订单仍可翻阅。');
    });

    const connection = navigator.connection || navigator.webkitConnection || navigator.mozConnection;
    if (connection && typeof connection.addEventListener === 'function') {
      connection.addEventListener('change', () => {
        renderEnvBadge();
        renderLocal();
      });
    }

    let resizeTimer = null;
    window.addEventListener('resize', () => {
      if (resizeTimer) window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        renderLocal();
        renderEnvBadge();
      }, 220);
    });
  }

  /* ---------------------------------------------------------
     Init
     --------------------------------------------------------- */

  function init() {
    document.body.classList.toggle('low-data', state.lowData);
    runtime.plan = buildPlan(currentTrip());
    runtime.orderView = buildOrderView(currentTrip(), runtime.plan);
    runtime.events = [makeBaselineEvent(currentTrip(), runtime.plan)];

    renderTripSwitch();
    renderHero();
    renderPlanner();
    renderCollab();
    renderWellbeing();
    renderLocal();
    renderEnvBadge();
    renderVoiceUI();

    bindEvents();
    startTrackerClock();
    showInitialVoice();

    window.setInterval(() => {
      renderLocalContext();
    }, 30000);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
