import {
  extractAlipayLifeClues,
  parseChatLog,
  pickCandidateQuotes,
  stripSystemTags,
} from '../engine/localAnalyzer';
import { GiftStats, KeywordTag, PresetStory } from '../types/gift';
import { getDefaultPaletteForRelation } from '../utils/colorTheme';

const LOVER_RAW = `[2025-12-03 23:41] 阿哲：刚出公司楼，今晚的晚风有点冷，你到家没？
[2025-12-03 23:43] 小鹿：刚到家！给你留了半块草莓蛋糕在冰箱，记得视频监督我吃
[2026-01-12 00:18] 小鹿：改完第7版PPT了，感觉灵魂被抽干，好想抱抱
[2026-01-12 00:19] 阿哲：别哭，我点好你最爱的热芋泥波波了，二十分钟到楼下门卫室，到家打给我
[2026-02-14 19:15] 阿哲：高铁站送完你我就后悔了，刚才回头看你进站的样子差点没忍住
[2026-02-14 19:18] 小鹿：笨蛋，我上车才敢哭。下个月我休年假去找你，下次见面要吃三顿火锅
[2026-03-22 21:04] 小鹿：算了今天不想说话了，你先忙你的吧
[2026-03-22 21:07] 阿哲：错了错了，三分钟自动投降！刚才是我嘴硬，其实我一直盯着手机等你回我
[2026-03-22 21:08] 小鹿：哼，罚你下次见面背我爬半小时山，不许赖皮
[2026-05-19 23:55] 小鹿：楼下捡到的那只小橘猫今天会用猫砂了！给它起什么名字好呀？
[2026-05-19 23:57] 阿哲：叫“锅巴”吧！黄澄澄又脆生生的，以后锅巴就是咱俩异地恋的留守小管家
[2026-07-08 01:12] 阿哲：刚落地出差城市，锅巴今天有没有想爸爸？
[2026-07-08 01:14] 小鹿：锅巴已经占领了你的枕头！我也是，超级想你，快点到家休息
[2026-10-01 23:59] 阿哲：咱们的小荷包攒够去海边跨年的预算啦，零点一定要在同一座城市牵着你的手
[2026-12-31 23:58] 小鹿：还有两分钟零点啦！阿哲，回头看，我在你身后三步远的地方
[2027-01-01 00:01] 阿哲：新年快乐小鹿，谢谢你把“下次见面”变成了现在的“就在身边”`;

const FRIEND_RAW = `[2023-03-14 01:35] 林林：救命！高数作业最后一题我看了二十分钟，它认识我我不认识它
[2023-03-14 01:37] 阿圆：别慌，我正在宿舍阳台接热水，三分钟后发你草稿纸拍照，一起赶DDL
[2023-05-20 12:18] 阿圆：今天二食堂一楼又上黑暗料理了，千万别踩雷，快来三楼抢最后两碗酸菜鱼
[2023-05-20 12:20] 林林：收到！百米冲刺中，替我留两片鱼和加倍宽粉，不抢到不姓林
[2023-10-18 02:09] 林林：刚被导师打回开题报告，一个人在操场吹风，感觉自己好废
[2023-10-18 02:11] 阿圆：别动！穿着睡衣下楼陪你绕操场走十圈，顺便带你吃校门口烤冷面，天塌了咱俩一起顶
[2024-01-06 00:44] 阿圆：期末周第4天，我已经分不清咖啡和酱油的区别了，凌晨两点还要背专业课
[2024-01-06 00:46] 林林：撑住！考完最后一科我们就去吃那家排队两小时的铜锅涮肉，谁先睡谁是小狗
[2024-04-29 22:15] 林林：面试居然过了！！我手在抖，第一个发消息告诉你
[2024-04-29 22:16] 阿圆：我就知道你可以！！今晚宵夜我请客，不醉不归（两瓶冰峰那种）
[2024-09-12 23:28] 阿圆：简历投了三十份还没回音，今天差点在地铁上哭出来
[2024-09-12 23:30] 林林：哭啥，大不了先来我租的小客厅打地铺，锅里永远给你留一双筷子
[2025-05-18 18:40] 林林：整理行李箱的时候翻出咱俩大一军训的丑照，笑到邻居敲墙
[2025-05-18 18:42] 阿圆：不许删！等八十岁跳广场舞的时候拿出来当入会门票
[2025-06-20 01:52] 阿圆：明天就要拍毕业照了，突然有点舍不得宿舍那张吱呀响的铁床
[2025-06-20 01:55] 林林：约定好了，毕业典礼一结束就买绿皮火车票去海边看日出，下个四年还要当彼此的头号损友`;

const FAMILY_RAW = `[2025-09-15 19:20] 妈妈：到北京了吗？下飞机记得给妈发个定位，别光顾着看手机
[2025-09-15 19:25] 我：刚坐上地铁啦妈，一切顺利，你早点休息
[2025-10-28 07:32] 妈妈：天气预报说你们那边降温了，我刚给你买了两条加绒秋裤，地址对不对？
[2025-10-28 08:15] 我：哎呀我不冷，北京屋里有暖气，你别总乱花钱买这些
[2025-11-12 14:10] 妈妈：菜鸟包裹单号发你了，里面是家里自己熏的腊肉和外婆晒的红薯干，记得放冰箱冷冻
[2025-11-12 14:18] 我：收到！正好周末自己煮锅腊肉焖饭，馋好久了
[2025-12-09 23:05] 妈妈：这么晚还亮着，是不是又加班没睡？别老点外卖，对胃不好
[2025-12-09 23:08] 我：刚到家煮了碗面呢，加了两个荷包蛋，妈你快睡吧别熬夜
[2026-01-19 10:02] 妈妈：[支付宝亲情卡] 妈把亲情卡额度调高了2000，天冷买件厚羽绒服，别舍不得花
[2026-01-19 10:15] 我：我自己有工资呢妈，你留着买点喜欢的东西吧，不用老给我充亲情卡
[2026-01-19 10:16] 妈妈：拿着！你在外面一个人不容易，妈不图别的，就盼你吃饱穿暖平平安安
[2026-02-05 21:40] 妈妈：车票买好了没有？今年腊肉我多熏了两块，阳台的蒜苗都长齐了等你回来炒
[2026-02-05 21:43] 我：买好啦！腊月二十八下午到家，第一顿就要吃你炒的蒜苗腊肉
[2026-02-12 23:36] 妈妈：明天就要回来了吧，我把你房间被子抱出去晒了一下午，全是太阳味
[2026-02-12 23:40] 我：妈，看见你发这些我突然好想回家了，明天见
[2026-02-13 08:05] 妈妈：不急，路上慢点，锅里一直给你温着小米粥呢`;

function computeRealPresetMetrics(
  rawText: string,
  sender: string,
  receiver: string,
  keywordSpecs: Array<{ word: string; note: string }>
) {
  const messages = parseChatLog(rawText, sender, receiver);
  const totalMessages = messages.length;
  const totalChars = messages.reduce(
    (sum, m) => sum + (stripSystemTags(m.content) || m.content).replace(/\s+/g, '').length,
    0
  );
  const lateCount = messages.filter((m) => m.isLateNight).length;
  const lateNightRatio = Math.round((lateCount / Math.max(1, totalMessages)) * 100);

  const keywords: KeywordTag[] = keywordSpecs.map((spec) => {
    const escaped = spec.word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const re = new RegExp(escaped, 'gi');
    const count = messages.reduce((sum, m) => {
      const matches = m.content.match(re);
      return sum + (matches ? matches.length : 0);
    }, 0);
    return { word: spec.word, count: Math.max(1, count), note: spec.note };
  });

  keywords.sort((a, b) => b.count - a.count);

  const stats: GiftStats = {
    totalChars,
    totalMessages,
    lateNightRatio,
    topKeyword: keywords[0]?.word || '陪伴',
  };

  return {
    stats,
    keywords,
    lifeClues: extractAlipayLifeClues([rawText]),
    candidateQuotes: pickCandidateQuotes(messages),
  };
}

const loverMetrics = computeRealPresetMetrics(LOVER_RAW, '阿哲', '小鹿', [
  { word: '锅巴', note: '楼下捡到的那只小橘猫，成了咱俩异地恋的留守小管家。' },
  { word: '到家', note: '比起“我爱你”，深夜那句“到家打给我”才是最踏实的心安。' },
  { word: '下次见面', note: '每次高铁站回头难过的时候，全靠这四个字撑着倒计时。' },
  { word: '小荷包', note: '两个人一起攒下的跨年旅行基金，每一笔都是奔赴的期待。' },
  { word: '小鹿', note: '连名带姓喊不出口的昵称，每次出现在屏幕里都带着笑意。' },
  { word: '草莓蛋糕', note: '冰箱里留的那半块甜品，是隔着屏幕也要监督你吃掉的温柔。' },
]);

const friendMetrics = computeRealPresetMetrics(FRIEND_RAW, '林林', '阿圆', [
  { word: '操场', note: '开题报告被打回的深夜，穿着睡衣也要陪你走完十圈。' },
  { word: '宿舍', note: '半夜接热水、铁床吱呀作响，四年的青春都在这间小屋里。' },
  { word: '酸菜鱼', note: '一楼避雷三楼冲刺，为了多加两片鱼和宽粉百米奔袭。' },
  { word: 'DDL', note: '高数草稿纸和咖啡酱油分不清的期末周，全靠彼此续命。' },
  { word: '小客厅', note: '“先来我租的小客厅打地铺，永远给你留一双筷子”，比什么都硬气。' },
  { word: '日出', note: '绿皮火车票已经预定，毕业第一站一起去海边看太阳升起。' },
]);

const familyMetrics = computeRealPresetMetrics(FAMILY_RAW, '我', '妈妈', [
  { word: '腊肉', note: '从秋天就开始熏，阳台蒜苗都算好了日子等我回家炒。' },
  { word: '亲情卡', note: '嘴上嫌我乱吃乱花，转头又偷偷把支付宝亲情卡额度调高。' },
  { word: '天冷', note: '她那边的天气预报永远定位在我的城市，比我先知道降温。' },
  { word: '点外卖', note: '嘴上念叨别点外卖对胃不好，其实是心疼我一个人没吃好饭。' },
  { word: '太阳味', note: '回家前一天晒了一下午的被子，是城市里买不到的踏实。' },
  { word: '小米粥', note: '锅里一直温着的那碗粥，接住了风尘仆仆的所有疲惫。' },
]);

export const PRESET_STORIES: PresetStory[] = [
  {
    id: 'lover-365',
    emoji: '💌',
    cardTitle: '异地恋第 365 天',
    pairLabel: '阿哲 & 小鹿',
    relationLabel: '恋人 · 一周年',
    teaser: '深夜热芋泥波波、吵架 3 分钟秒怂、小荷包攒钱、橘猫“锅巴”与跨年牵手。',
    rawChatText: LOVER_RAW,
    gift: {
      id: 'NO.2026-0365',
      relationType: 'lover',
      senderName: '阿哲',
      receiverName: '小鹿',
      magazineTitle: '与你隔山海却同频的第 365 天',
      subtitle: '把 16 次深夜报平安、情侣小荷包与小橘猫“锅巴”，折成一封能拆开的时光情书',
      envelopeSubtitle: '一封藏在聊天记录里的时光情书',
      badges: ['深夜报平安', '三分钟秒怂', '锅巴的小管家'],
      stats: loverMetrics.stats,
      keywords: loverMetrics.keywords,
      lifeClues: loverMetrics.lifeClues,
      candidateQuotes: loverMetrics.candidateQuotes,
      themePalette: getDefaultPaletteForRelation('lover'),
      moments: [
        {
          id: 'm1',
          illustrationId: 'lover-midnight',
          dateLabel: '2026.01.12 · 00:19',
          title: '凌晨十二点的热芋泥波波',
          quote: '别哭，我点好你最爱的热芋泥波波了，二十分钟到楼下门卫室，到家打给我',
          speaker: '阿哲',
          commentary: '隔着城市和夜色不能立刻抱住你，但外卖小哥替我送去的那杯热奶茶，是我最笨拙也最想给你的及时雨。',
        },
        {
          id: 'm2',
          illustrationId: 'lover-station',
          dateLabel: '2026.02.14 · 19:15',
          title: '高铁检票口的三步一回头',
          quote: '高铁站送完你我就后悔了，刚才回头看你进站的样子差点没忍住',
          speaker: '阿哲',
          commentary: '每次送别都在心里倒数下一次重逢，原来真正舍不得的人，连背影离开视线都觉得漫长。',
        },
        {
          id: 'm3',
          illustrationId: 'lover-cat',
          captionTag: '锅巴 Zzz',
          dateLabel: '2026.05.19 · 23:57',
          title: '留守小管家“锅巴”上线',
          quote: '叫“锅巴”吧！黄澄澄又脆生生的，以后锅巴就是咱俩异地恋的留守小管家',
          speaker: '阿哲',
          commentary: '一只被捡回家的橘猫，顺理成章成了两个人共同牵挂的锚点，连出差落地第一句都在问它。',
        },
        {
          id: 'm4',
          illustrationId: 'lover-fireworks',
          dateLabel: '2026.12.31 · 23:58',
          title: '身后三步远的跨年惊喜',
          quote: '还有两分钟零点啦！阿哲，回头看，我在你身后三步远的地方',
          speaker: '小鹿',
          commentary: '小荷包里一笔笔攒下的跨年预算，终于在烟花升起前两分钟，兑现成了转身就能撞进怀里。',
        },
      ],
      timeline: [
        {
          id: 't1',
          dateLabel: '2025.12.03',
          stageTitle: '深夜报平安',
          temperature: 74,
          summary: '冬夜加班后的晚风与冰箱里的半块草莓蛋糕，把平淡日子暖出微光。',
          quote: '刚到家！给你留了半块草莓蛋糕在冰箱，记得视频监督我吃',
          speaker: '小鹿',
          evidence: { warmCues: ['到家', '抱抱', '蛋糕'], dipCues: ['抽干'], latePct: 100 },
        },
        {
          id: 't2',
          dateLabel: '2026.03.22',
          stageTitle: '小吵秒和',
          temperature: 61,
          summary: '短暂赌气后三分钟自动投降，被罚下次见面背着爬半小时山。',
          quote: '错了错了，三分钟自动投降！刚才是我嘴硬，其实我一直盯着手机等你回我',
          speaker: '阿哲',
          evidence: { warmCues: ['见面', '火锅'], dipCues: ['算了', '不说话', '错了'], latePct: 0 },
        },
        {
          id: 't3',
          dateLabel: '2026.05.19',
          stageTitle: '共同养猫',
          temperature: 85,
          summary: '小橘猫正式得名“锅巴”，两个人又一起往跨年小荷包里攒下期待。',
          quote: '叫“锅巴”吧！黄澄澄又脆生生的，以后锅巴就是咱俩异地恋的留守小管家',
          speaker: '阿哲',
          evidence: { warmCues: ['想你', '到家'], dipCues: [], latePct: 100 },
        },
        {
          id: 't4',
          dateLabel: '2027.01.01',
          stageTitle: '跨年奔赴',
          temperature: 96,
          summary: '跨越距离在零点前夕出现在彼此身后，“下次见面”终于变成“就在身边”。',
          quote: '新年快乐小鹿，谢谢你把“下次见面”变成了现在的“就在身边”',
          speaker: '阿哲',
          evidence: { warmCues: ['小荷包', '牵着', '回头', '身边'], dipCues: [], latePct: 100 },
        },
      ],
      quiz: [
        {
          id: 'q1',
          question: '你们给捡来的小橘猫起了个什么又脆又香的名字？',
          options: ['奶盖', '锅巴', '蛋挞', '麻薯'],
          correctIndex: 1,
          sourceQuote: '阿哲：“叫‘锅巴’吧！黄澄澄又脆生生的，以后锅巴就是咱俩异地恋的留守小管家”',
          rightFeedback: '秒答！锅巴小管家在枕头上为你鼓掌！',
          wrongFeedback: '罚你去给锅巴铲三天猫砂！正确答案是「锅巴」～',
        },
        {
          id: 'q2',
          question: '那次闹别扭三分钟投降后，小鹿罚阿哲下次见面做什么？',
          options: ['写八百字检讨', '买十杯芋泥波波', '背她爬半小时山', '洗一个月碗'],
          correctIndex: 2,
          sourceQuote: '小鹿：“哼，罚你下次见面背我爬半小时山，不许赖皮”',
          rightFeedback: '记忆力满分！看来这笔账记得清清楚楚呢～',
          wrongFeedback: '差点就赖掉体力活了！小鹿当时可是罚了「背她爬半小时山」哦！',
        },
        {
          id: 'q3',
          question: '1月12日凌晨改完第7版PPT快崩溃时，阿哲悄悄给你点了什么送到楼下？',
          options: ['热芋泥波波', '冰美式咖啡', '芝士烤红薯', '原味豆浆油条'],
          correctIndex: 0,
          sourceQuote: '阿哲：“别哭，我点好你最爱的热芋泥波波了，二十分钟到楼下门卫室”',
          rightFeedback: '甜度爆表！凌晨十二点的热饮最难忘～',
          wrongFeedback: '喝错啦！那天凌晨悄悄送达门卫室的是「热芋泥波波」呀！',
        },
      ],
      closingMessage: '山海很远，但每次看聊天记录都觉得你从未离开过半步。纪念日快乐，往后的每一个凌晨与黄昏，我都想亲自接你到家。',
      createdAt: '2026-12-02',
      interactionInsight: {
        initiator: '阿哲 & 小鹿',
        styleTag: '深夜高频电台型',
        summary: '阿哲和小鹿各发出了 8 条对话，69% 的故事发生在 23:00 后的深夜，默契满分。',
      },
      coupon: {
        title: '背你爬山 & 热芋泥波波兑现券',
        promise: '凭此券随时找阿哲兑换：背你爬半小时山，或凌晨十二点送达一杯热芋泥波波',
        validNote: '仅限小鹿本人核销 · 永久有效',
      },
    },
  },
  {
    id: 'friend-grad',
    emoji: '👯',
    cardTitle: '毕业前夕损友四年',
    pairLabel: '林林 & 阿圆',
    relationLabel: '挚友 · 毕业季',
    teaser: '凌晨两点宿舍赶 DDL、三楼抢酸菜鱼、操场夜谈托底，约好毕业去看海。',
    rawChatText: FRIEND_RAW,
    gift: {
      id: 'NO.2026-0620',
      relationType: 'friend',
      senderName: '林林',
      receiverName: '阿圆',
      magazineTitle: '铁床吱呀作响的四年青春合订本',
      subtitle: '致我的头号损友：一起抢过食堂最后两碗酸菜鱼，也一起在凌晨两点扛过所有天塌',
      envelopeSubtitle: '一封盖着毕业邮戳的挚友纪念函',
      badges: ['DDL战友', '酸菜鱼抢手', '操场夜谈'],
      stats: friendMetrics.stats,
      keywords: friendMetrics.keywords,
      lifeClues: friendMetrics.lifeClues,
      candidateQuotes: friendMetrics.candidateQuotes,
      themePalette: getDefaultPaletteForRelation('friend'),
      moments: [
        {
          id: 'f1',
          illustrationId: 'friend-ddl',
          captionTag: '01:35',
          dateLabel: '2023.03.14 · 01:37',
          title: '阳台接热水顺便拯救高数',
          quote: '别慌，我正在宿舍阳台接热水，三分钟后发你草稿纸拍照，一起赶DDL',
          speaker: '阿圆',
          commentary: '所谓革命友谊，就是凌晨一点半你刚发出哀嚎，三分钟后那张写满步骤的草稿纸就已经飞进了对话框。',
        },
        {
          id: 'f2',
          illustrationId: 'friend-canteen',
          dateLabel: '2023.05.20 · 12:18',
          title: '食堂三楼酸菜鱼保卫战',
          quote: '今天二食堂一楼又上黑暗料理了，千万别踩雷，快来三楼抢最后两碗酸菜鱼',
          speaker: '阿圆',
          commentary: '避雷情报永远第一时间同步，抢饭永远双排组队，连多加一勺宽粉都要彼此留着。',
        },
        {
          id: 'f3',
          illustrationId: 'friend-campus',
          dateLabel: '2023.10.18 · 02:11',
          title: '凌晨两点的睡衣陪走十圈',
          quote: '别动！穿着睡衣下楼陪你绕操场走十圈，顺便带你吃校门口烤冷面，天塌了咱俩一起顶',
          speaker: '阿圆',
          commentary: '成年人很少问“你怎么了”，真正的朋友只会套上外套下楼，在晚风里把你的崩溃接住。',
        },
        {
          id: 'f4',
          illustrationId: 'friend-sea',
          dateLabel: '2025.06.20 · 01:55',
          title: '绿皮火车与海边日出之约',
          quote: '约定好了，毕业典礼一结束就买绿皮火车票去海边看日出，下个四年还要当彼此的头号损友',
          speaker: '林林',
          commentary: '毕业只是换了座城市继续并肩，丑照和一双筷子都留着，八十岁跳广场舞还得一起 C 位出道。',
        },
      ],
      timeline: [
        {
          id: 'ft1',
          dateLabel: '2023.03.14',
          stageTitle: '凌晨并肩',
          temperature: 74,
          summary: '高数作业卡壳的深夜，三分钟传来的草稿纸结下了硬核战友情。',
          quote: '我正在宿舍阳台接热水，三分钟后发你草稿纸拍照，一起赶DDL',
          speaker: '阿圆',
          evidence: { warmCues: ['别慌', '一起'], dipCues: [], latePct: 50 },
        },
        {
          id: 'ft2',
          dateLabel: '2023.10.18',
          stageTitle: '低谷托底',
          temperature: 64,
          summary: '开题报告被打回与深夜赶期末周，穿着睡衣下楼陪走十圈治好了内耗。',
          quote: '天塌了咱俩一起顶',
          speaker: '阿圆',
          evidence: { warmCues: ['一起'], dipCues: ['打回', '好废', '熬夜'], latePct: 100 },
        },
        {
          id: 'ft3',
          dateLabel: '2024.09.12',
          stageTitle: '一双筷子',
          temperature: 83,
          summary: '简历没回音在地铁差点崩溃时，一句“锅里永远给你留一双筷子”瞬间破防。',
          quote: '大不了先来我租的小客厅打地铺，锅里永远给你留一双筷子',
          speaker: '林林',
          evidence: { warmCues: ['永远'], dipCues: ['没回音', '差点哭'], latePct: 50 },
        },
        {
          id: 'ft4',
          dateLabel: '2025.06.20',
          stageTitle: '奔赴看海',
          temperature: 95,
          summary: '毕业前夕凌晨夜话，定下绿皮火车去海边看日出的四年续约。',
          quote: '下个四年还要当彼此的头号损友',
          speaker: '林林',
          evidence: { warmCues: ['约定', '日出'], dipCues: ['舍不得'], latePct: 50 },
        },
      ],
      quiz: [
        {
          id: 'fq1',
          question: '在二食堂一楼又上黑暗料理那天，阿圆喊林林冲去三楼抢什么？',
          options: ['麻辣香锅', '最后两碗酸菜鱼', '黄焖鸡米饭', '炸鸡汉堡'],
          correctIndex: 1,
          sourceQuote: '阿圆：“千万别踩雷，快来三楼抢最后两碗酸菜鱼”',
          rightFeedback: '干饭人 DNA 动了！连加倍宽粉都没忘记！',
          wrongFeedback: '这都能忘！当年为了抢「最后两碗酸菜鱼」可是百米冲刺啊！',
        },
        {
          id: 'fq2',
          question: '秋招投三十份简历没回音快哭了，林林承诺在小客厅永远给阿圆留什么？',
          options: ['一张折叠床', '一双筷子', '一台游戏机', '半箱泡面'],
          correctIndex: 1,
          sourceQuote: '林林：“大不了先来我租的小客厅打地铺，锅里永远给你留一双筷子”',
          rightFeedback: '破防了！这就是一辈子的底气啊～',
          wrongFeedback: '不止是打地铺哦，林林说「锅里永远给你留一双筷子」！',
        },
        {
          id: 'fq3',
          question: '两位损友约好八十岁跳广场舞时，要拿什么当“入会门票”？',
          options: ['高数笔记', '大一军训的丑照', '毕业论文', '食堂饭卡'],
          correctIndex: 1,
          sourceQuote: '阿圆：“不许删！等八十岁跳广场舞的时候拿出来当入会门票”',
          rightFeedback: '哈哈哈哈谁删谁小狗！丑照已经永久存档！',
          wrongFeedback: '当然是让邻居敲墙的「大一军训的丑照」啦！',
        },
      ],
      closingMessage: '毕业快乐，我最铁的战友！以后不管去哪座城市搬砖，只要你一个消息，我永远是那个穿睡衣也要下楼陪你走十圈的人。',
      createdAt: '2026-12-02',
      interactionInsight: {
        initiator: '林林 & 阿圆',
        styleTag: '深夜互助吐槽型',
        summary: '两人你来我往共 16 条对话，63% 集中在凌晨两点赶 DDL 与夜谈时刻，默契无需多言。',
      },
      coupon: {
        title: '铜锅涮肉 & 海边日出同行券',
        promise: '凭此券随时召唤头号损友一起去吃排队两小时的铜锅涮肉，或买票去看日出',
        validNote: '谁先放鸽子谁请两瓶冰峰 · 永久有效',
      },
    },
  },
  {
    id: 'family-mom',
    emoji: '🏡',
    cardTitle: '妈妈的碎碎念合集',
    pairLabel: '妈妈 & 我',
    relationLabel: '家人 · 亲情记',
    teaser: '买秋裤、菜鸟寄自家熏腊肉、别点外卖、调高亲情卡额度，嘴硬又最软的爱。',
    rawChatText: FAMILY_RAW,
    gift: {
      id: 'NO.2026-0815',
      relationType: 'family',
      senderName: '我',
      receiverName: '妈妈',
      magazineTitle: '藏在亲情卡与腊肉快递里的爱',
      subtitle: '以前总嫌妈妈的消息太长太唠叨，翻完这 16 段记录才发现，字字句句都是怕我受委屈',
      envelopeSubtitle: '一封送给全世界最嘴硬心软妈妈的回信',
      badges: ['加绒秋裤', '亲情卡护航', '平平安安'],
      stats: familyMetrics.stats,
      keywords: familyMetrics.keywords,
      lifeClues: familyMetrics.lifeClues,
      candidateQuotes: familyMetrics.candidateQuotes,
      themePalette: getDefaultPaletteForRelation('family'),
      moments: [
        {
          id: 'm_f1',
          illustrationId: 'family-coat',
          dateLabel: '2025.10.28 · 07:32',
          title: '比我还早知道降温的定位',
          quote: '天气预报说你们那边降温了，我刚给你买了两条加绒秋裤，地址对不对？',
          speaker: '妈妈',
          commentary: '嘴上说着“屋里有暖气不用买”，但签收那天晚上偷偷穿上时，暖得像把太阳穿在了身上。',
        },
        {
          id: 'm_f2',
          illustrationId: 'family-parcel',
          dateLabel: '2025.11.12 · 14:10',
          title: '跨越两千公里的烟火气快递',
          quote: '菜鸟包裹单号发你了，里面是家里自己熏的腊肉和外婆晒的红薯干，记得放冰箱冷冻',
          speaker: '妈妈',
          commentary: '妈妈的想念从来不挂在嘴边，它被真空封进塑料袋，贴上包裹单号，塞满了我租来的小冰箱。',
        },
        {
          id: 'm_f3',
          illustrationId: 'family-envelope',
          dateLabel: '2026.01.19 · 10:16',
          title: '不许退回的 2000 块亲情卡额度',
          quote: '拿着！你在外面一个人不容易，妈不图别的，就盼你吃饱穿暖平平安安',
          speaker: '妈妈',
          commentary: '明明已经工作了，在她眼里还是那个出门会饿着的小孩。那句“平平安安”，是她每天最朴素的许愿。',
        },
        {
          id: 'm_f4',
          illustrationId: 'family-kitchen',
          dateLabel: '2026.02.13 · 08:05',
          title: '永远温着小米粥的那盏灯',
          quote: '不急，路上慢点，锅里一直给你温着小米粥呢',
          speaker: '妈妈',
          commentary: '世界上只有一个地方，不管你什么时候推开门，被子都晒好了太阳，锅里都温着刚好的温度。',
        },
      ],
      timeline: [
        {
          id: 'mt1',
          dateLabel: '2025.09.15',
          stageTitle: '落地牵挂',
          temperature: 68,
          summary: '每次出远门落地都要发个定位，她才肯放心地把手机息屏。',
          quote: '到北京了吗？下飞机记得给妈发个定位，别光顾着看手机',
          speaker: '妈妈',
          evidence: { warmCues: ['休息'], dipCues: [], latePct: 0 },
        },
        {
          id: 'mt2',
          dateLabel: '2025.11.12',
          stageTitle: '寄出乡愁',
          temperature: 76,
          summary: '自家熏的腊肉配外婆晒的红薯干，把家里的灶台味道打包寄进大城市。',
          quote: '里面是家里自己熏的腊肉和外婆晒的红薯干，记得放冰箱冷冻',
          speaker: '妈妈',
          evidence: { warmCues: ['腊肉', '到家'], dipCues: ['加班', '熬夜'], latePct: 50 },
        },
        {
          id: 'mt3',
          dateLabel: '2026.01.19',
          stageTitle: '亲情护航',
          temperature: 89,
          summary: '悄悄调高支付宝亲情卡额度，只怕孩子在外面省着不敢买厚羽绒服。',
          quote: '妈不图别的，就盼你吃饱穿暖平平安安',
          speaker: '妈妈',
          evidence: { warmCues: ['亲情卡', '吃饱', '平安'], dipCues: [], latePct: 0 },
        },
        {
          id: 'mt4',
          dateLabel: '2026.02.13',
          stageTitle: '被子晒阳',
          temperature: 96,
          summary: '晒透太阳的棉被和锅里一直温着的小米粥，是一整年最温暖的终点站。',
          quote: '不急，路上慢点，锅里一直给你温着小米粥呢',
          speaker: '妈妈',
          evidence: { warmCues: ['回家', '小米粥', '腊肉'], dipCues: [], latePct: 50 },
        },
      ],
      quiz: [
        {
          id: 'mq1',
          question: '11月寄来的菜鸟包裹里，除了外婆晒的红薯干，还有什么硬菜？',
          options: ['自家熏的腊肉', '糖醋排骨罐头', '手工牛肉丸', '桂花糯米藕'],
          correctIndex: 0,
          sourceQuote: '妈妈：“里面是家里自己熏的腊肉和外婆晒的红薯干，记得放冰箱冷冻”',
          rightFeedback: '一听就饿了！回家第一顿就是蒜苗炒腊肉！',
          wrongFeedback: '馋错菜啦～家里亲手熏的那当然是「自家熏的腊肉」呀！',
        },
        {
          id: 'mq2',
          question: '1月19日妈妈把支付宝亲情卡额度调高了多少，叮嘱去买件厚羽绒服？',
          options: ['500元', '1000元', '2000元', '5200元'],
          correctIndex: 2,
          sourceQuote: '妈妈：“[支付宝亲情卡] 妈把亲情卡额度调高了2000，天冷买件厚羽绒服”',
          rightFeedback: '妈妈的心意要大大方方收下才行～',
          wrongFeedback: '记漏了一个零？妈妈豪气调高了整整「2000元」呢！',
        },
        {
          id: 'mq3',
          question: '回家那天早上8点，妈妈在留言里说锅里一直给你温着什么？',
          options: ['白切鸡', '小米粥', '鲜肉小馄饨', '红糖糍粑'],
          correctIndex: 1,
          sourceQuote: '妈妈：“不急，路上慢点，锅里一直给你温着小米粥呢”',
          rightFeedback: '胃和心一下子都暖起来了，记得多吃两碗！',
          wrongFeedback: '早上刚进家门最养胃的当然是锅里一直温着的「小米粥」呀！',
        },
      ],
      closingMessage: '妈，以前总觉得你嘱咐太多，其实每次一个人在外头加班的时候，都是翻着你的碎碎念才觉得心里踏实。今年我也长大了，换我提醒你天冷加衣！',
      createdAt: '2026-12-02',
      interactionInsight: {
        initiator: '妈妈 & 我',
        styleTag: '烟火叮嘱守护型',
        summary: '妈妈发出了 10/16 条叮嘱，从加绒秋裤、菜鸟包裹到支付宝亲情卡，句句不提爱却处处是爱。',
      },
      coupon: {
        title: '周末回家吃热饭陪伴券',
        promise: '凭此券随时约我回家吃你炒的蒜苗腊肉，陪你晚饭后在小区散步聊天',
        validNote: '来自长大了一点的孩子 · 永久有效',
      },
    },
  },
];
