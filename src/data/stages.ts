export type PlayerRole =
  | '國小生眼力搜查'
  | '大小孩合作'
  | '國中生解碼軍師';

export type AgeGroup =
  | 'kindergarten'
  | 'lower'
  | 'middle'
  | 'upper'
  | 'junior_high';

export interface AgeGroupOption {
  id: AgeGroup;
  label: string;
  shortLabel: string;
  baseScore: number;
}

/**
 * 收集年齡越大的分數越低：幼稚園 15 分 > 低年級 13 分 > 中年級 11 分 > 高年級 10 分 > 國中生 8 分
 */
export const AGE_GROUP_OPTIONS: AgeGroupOption[] = [
  { id: 'kindergarten', label: '幼稚園', shortLabel: '幼稚園', baseScore: 15 },
  { id: 'lower', label: '國小低年級', shortLabel: '低年級', baseScore: 13 },
  { id: 'middle', label: '國小中年級', shortLabel: '中年級', baseScore: 11 },
  { id: 'upper', label: '國小高年級', shortLabel: '高年級', baseScore: 10 },
  { id: 'junior_high', label: '國中生隊長', shortLabel: '國中生', baseScore: 8 },
];

export interface ClueImage {
  src: string;
  caption: string;
  maskArea?: 'center' | 'bottom-left' | 'bottom-right' | 'full';
}

export interface Question {
  id: string;
  order: 1 | 2 | 3 | 4;
  role: PlayerRole;
  prompt: string;
  placeholder: string;
  acceptedAnswers: string[];
  hint: string;
  chainStory: string;
  clueImage?: ClueImage;
}

export interface Stage {
  id: string;
  stageNumber: number;
  isHidden?: boolean;
  title: string;
  shortTitle: string;
  puzzlePieceName: string;
  addressFragment?: string;
  emoji: string;
  accentBg: string;
  accentBorder: string;
  accentText: string;
  transport: string;
  openingHours: string;
  closedBadge?: string;
  introStory: string;
  questions: [Question, Question, Question, Question];
}

export const GAME_CONFIG = {
  title: '時空偵探團：失落的 8 塊台中記憶',
  subtitle: '台中城市兩日實境尋寶大冒險',
  /** 領隊密碼：現場跳過題目專用 */
  gmPin: '0000',
  /** 主辦方密碼：開啟監控後台與審核到家／完賽／車票加分專用 */
  organizerPin: '8888',
  finalGpsCoordinates: '24.1419, 120.6465',
  finalDestinationAddress: '408臺中市南屯區同心里五權西路二段245號',
  day1Curfew: '17:30',
  /**
   * 帶隊大人可於出發前在此自訂破關後的實體獎勵或慶功地點訊息
   */
  finalTreasureMessage:
    '恭喜偵探團完成兩日冒險與所有時空記憶拼圖！終極 GPS 座標（24.1419, 120.6465）已成功解密！請向主辦方結算最終得分，分數高低將決定最終獎項！',
};

export const STAGES: Stage[] = [
  {
    id: 'stage-1',
    stageNumber: 1,
    title: '舊臺中車站＆宮原眼科',
    shortTitle: '舊車站＆宮原',
    puzzlePieceName: '百年鐵道與紅磚記憶',
    addressFragment: '19',
    emoji: '🚂',
    accentBg: 'bg-amber-100',
    accentBorder: 'border-amber-500',
    accentText: 'text-amber-900',
    transport: '台鐵「臺中車站」下車，從舊站前廣場步行即可抵達；宮原眼科步行約 3 分鐘。',
    openingHours: '舊軌月台全天開放；宮原眼科每日 10:00–21:00（全年無休）。',
    introStory:
      '第一道時空裂縫出現在百年紅磚與鐵軌交會之地！請偵探們先到舊臺中車站的舊軌月台，尋找停靠在記憶中的藍色火車頭。',
    questions: [
      {
        id: 's1-q1',
        order: 1,
        role: '國小生眼力搜查',
        prompt: '走上舊軌月台，找到那輛醒目的藍色柴油火車頭，車頭上的編號是「R ___」？（填入數字或完整編號皆可）',
        placeholder: '輸入數字或 R 開頭編號（如：000 或 R000）',
        acceptedAnswers: ['111', 'R111'],
        hint: '仔細看藍色火車頭正面或側面的白色大字編號，R 後面有三個相同的數字。',
        chainStory:
          '答對了！R111 號火車頭汽笛輕響，記憶指引你們走出舊車站，沿著中山路往前走 3 分鐘，來到紅磚拱廊的「宮原眼科」大門口！',
      },
      {
        id: 's1-q2',
        order: 2,
        role: '國小生眼力搜查',
        prompt: '低下頭看看宮原眼科門口地面上的銅雕裝置，有 10 隻排隊前進的小昆蟲正在搬運美食，牠們是什麼昆蟲？',
        placeholder: '輸入兩個字的小昆蟲名稱',
        acceptedAnswers: ['螞蟻'],
        hint: '牠們小小隻、排成一列在騎樓地板上，最喜歡搬運甜甜的東西喔！',
        chainStory:
          '沒錯，是勤勞的「螞蟻」！牠們正朝著宮原眼科閃亮的大門前進。走進騎樓找找看這棟老建築的歷史簡介牌吧！',
      },
      {
        id: 's1-q3',
        order: 3,
        role: '大小孩合作',
        prompt: '走進「宮原眼科」騎樓或大廳，找到牆上的歷史簡介牌！請問日治時期最初在這裡開設眼科醫院的日本醫師，名字叫做「宮原＿＿」？（填後兩字或全名皆可）',
        placeholder: '輸入兩字名字或全名（如：〇〇 或 宮原〇〇）',
        acceptedAnswers: ['武熊', '宮原武熊'],
        hint: '這位醫師姓「宮原」，名字第一個字是「武」、第二個字是一種動物（熊）。',
        chainStory:
          '沒錯，就是「宮原武熊」醫師！1927 年他在此開設眼科醫院，百年後保留紅磚拱廊重生為大家最愛的甜點殿堂。接著抬頭望向挑高大廳的天井上方吧！',
        clueImage: {
          src: './clues/s1.jpg',
          caption: '現場線索參考圖（文字已模糊遮罩，請至紅磚騎樓尋找牆面銅牌）',
          maskArea: 'bottom-right',
        },
      },
      {
        id: 's1-q4',
        order: 4,
        role: '國中生解碼軍師',
        prompt: '抬頭仰望挑高大廳的天井上方，那幅大大的紅色剪紙字，是由哪兩個一模一樣的中文字並排組成的？（請輸入那個單字）',
        placeholder: '輸入一個中文字',
        acceptedAnswers: ['喜'],
        hint: '那個雙拼剪紙字念作「ㄒㄧˇ」（雙喜臨門的意思），拆開來看就是兩個一模一樣的字喔！',
        chainStory:
          '沒錯，兩個「喜」字並肩成「囍」！第一塊「百年鐵道與紅磚記憶」拼圖正式點亮！',
      },
    ],
  },
  {
    id: 'stage-2',
    stageNumber: 2,
    title: '臺中公園',
    shortTitle: '臺中公園',
    puzzlePieceName: '湖心雙亭與古蹟記憶',
    addressFragment: '65',
    emoji: '🛶',
    accentBg: 'bg-emerald-100',
    accentBorder: 'border-emerald-500',
    accentText: 'text-emerald-900',
    transport: '搭乘市區公車至「臺中公園（雙十路）」或「臺中公園（自由路）」站下車即達。',
    openingHours: '全天候開放（全戶外動線，全年無休）。',
    introStory:
      '台中歷史最悠久的城市綠洲裡，藏著日治時期與清代交錯的記憶。請帶著偵探團沿著日月湖畔展開搜查！',
    questions: [
      {
        id: 's2-q1',
        order: 1,
        role: '國小生眼力搜查',
        prompt: '望向日月湖中央最有名的地標「湖心亭」，它的紅色屋頂一共有幾個尖頂？',
        placeholder: '輸入數字',
        acceptedAnswers: ['2'],
        hint: '湖心亭其實是兩座連在一起的涼亭（雙併式涼亭），數數看屋頂上有幾個尖尖的頂端！',
        chainStory:
          '賓果！雙併式的 2 個尖頂正是湖心亭的招牌特徵！接著往公園內的高處小山坡「砲台山」方向走，尋找古老的「望月亭」。',
      },
      {
        id: 's2-q2',
        order: 2,
        role: '國小生眼力搜查',
        prompt: '站在望月亭前抬頭看，正上方掛著一塊寫著四個金色大字的匾額，請問是哪四個字？',
        placeholder: '輸入四個中文字',
        acceptedAnswers: ['曲奏迎神'],
        hint: '這是清代留下的古匾，四個字念起來很有音樂與祭祀的感覺：「曲＿迎＿」。',
        chainStory:
          '好眼力！「曲奏迎神」四字歷經百年依舊清晰。繼續在公園裡尋找以前臺中神社遺留下來的基台吧！',
      },
      {
        id: 's2-q3',
        order: 3,
        role: '大小孩合作',
        prompt: '來到臺中神社遺址基台（鄰近銅馬與鳥居遺跡），請問基台正中央目前矗立著誰的銅像？',
        placeholder: '輸入人物名稱（兩個字）',
        acceptedAnswers: ['孔子'],
        hint: '這位至聖先師也是教師節的主角喔！',
        chainStory:
          '沒錯，就是至聖先師「孔子」銅像！旁邊還能看到神社留下的銅馬與古老的更樓。現在請國中生軍師整合線索！',
      },
      {
        id: 's2-q4',
        order: 4,
        role: '國中生解碼軍師',
        prompt: '歷史深度解碼：湖心亭建於西元 1908 年，當時是為了慶祝台灣哪一項南北貫通的重大交通建設「全線通車典禮」而特別建造的？（四個字）',
        placeholder: '輸入四個中文字',
        acceptedAnswers: ['縱貫鐵路'],
        hint: '請找公園內湖心亭旁的古蹟解說牌！那條連接基隆與高雄的鐵路叫做「＿＿鐵路」。',
        chainStory:
          '答對了！「縱貫鐵路」全線通車典禮就在臺中公園舉行，湖心亭也從此成為台中最具代表性的百年地標！',
        clueImage: {
          src: './clues/s2.jpg',
          caption: '現場線索參考圖（文字已模糊遮罩，請至日月湖畔尋找湖心亭解說牌）',
          maskArea: 'bottom-left',
        },
      },
    ],
  },
  {
    id: 'stage-3',
    stageNumber: 3,
    title: '臺中市孔廟',
    shortTitle: '臺中孔廟',
    puzzlePieceName: '金聲玉振與儒學記憶',
    addressFragment: '1',
    emoji: '🏮',
    accentBg: 'bg-rose-100',
    accentBorder: 'border-rose-500',
    accentText: 'text-rose-900',
    transport: '搭乘公車至「臺中孔廟」或「力行國小」站下車，步行約 3 分鐘。',
    openingHours: '週二至週日 09:00–17:00（週一固定休館）。',
    closedBadge: '週一休館',
    introStory:
      '莊嚴的朱紅大門與飛簷斗拱之中，藏著古代讀書人的智慧密碼。注意週一休館喔！請從正門「櫺星門」開始調查。',
    questions: [
      {
        id: 's3-q1',
        order: 1,
        role: '國小生眼力搜查',
        prompt: '走進孔廟前庭，看看「櫺星門」左右兩側小門上的門額題字（左「金聲」、右「玉振」），合起來是哪個四字成語？',
        placeholder: '輸入四字成語',
        acceptedAnswers: ['金聲玉振'],
        hint: '把左邊的「金聲」和右邊的「玉振」直接合在一起念出來！',
        chainStory:
          '正確！「金聲玉振」象徵孔子集大成的學問。穿過櫺星門，前方就是氣派的「大成門」了！',
      },
      {
        id: 's3-q2',
        order: 2,
        role: '國小生眼力搜查',
        prompt: '仔細數一數「大成門」正中央那對朱紅色大門，兩扇門合起來一共有幾顆金色大銅釘（門釘）？',
        placeholder: '輸入總數（數字）',
        acceptedAnswers: ['84'],
        hint: '先數單扇門一排有幾顆、共有幾排（一扇是 42 顆），兩扇合起來就是 42 × 2！',
        chainStory:
          '數得真準！一扇 42 顆、一對共 84 顆門釘（據說象徵孔門七十二賢與十二哲）。接著走進核心建築「大成殿」吧！',
      },
      {
        id: 's3-q3',
        order: 3,
        role: '大小孩合作',
        prompt: '在孔廟大門正前方有一面莊嚴的紅色照壁，上面寫著「＿＿宮牆」（典故出自《論語》子貢形容孔子學問高深），請問前面兩個字是什麼？',
        placeholder: '輸入兩個中文字',
        acceptedAnswers: ['萬仞'],
        hint: '「夫子之牆數仞」，形容牆高到有好幾萬「仞」（古代長度單位），念作「ㄨㄢˋ ㄖㄣˋ」。',
        chainStory:
          '完全正確！「萬仞宮牆」象徵孔子學問如高山般深厚。最後抬頭看看大成殿內的四字橫匾「＿＿至善」，準備進行最終密碼解鎖！',
        clueImage: {
          src: './clues/s3.jpg',
          caption: '現場線索參考圖（文字已模糊遮罩，請至孔廟大門前尋找紅色照壁）',
          maskArea: 'center',
        },
      },
      {
        id: 's3-q4',
        order: 4,
        role: '國中生解碼軍師',
        prompt: '軍師解碼：大成殿內高懸著「＿＿至善」四字橫匾；而剛才在大成門數出的 84 顆門釘，象徵孔門「72 賢」加上幾位「先哲」？請將「橫匾前兩字＋該先哲人數」連寫（例如：〇〇10）＝ ？',
        placeholder: '例如：〇〇10',
        acceptedAnswers: ['明德12'],
        hint: '抬頭看大成殿橫匾「＿＿至善」的前兩字是「明德」；孔門七十二賢之外還有 12 位先哲（72 + 12 = 84）！',
        chainStory:
          '太厲害了！「明德12」正是孔廟記憶的鑰匙，「金聲玉振與儒學記憶」拼圖點亮！',
      },
    ],
  },
  {
    id: 'stage-4',
    stageNumber: 4,
    title: '大墩文化中心＆國立臺灣美術館',
    shortTitle: '大墩＆國美館',
    puzzlePieceName: '綠川藝廊與雕塑記憶',
    addressFragment: '6',
    emoji: '🎨',
    accentBg: 'bg-sky-100',
    accentBorder: 'border-sky-500',
    accentText: 'text-sky-900',
    transport: '搭乘公車至「大墩文化中心（英才路）」或「美術館（五權西路）」站下車。',
    openingHours: '全戶外雕塑區全天開放（國美館室內展廳週一休館，本關為全戶外動線，週一也可解謎）。',
    introStory:
      '藝術的記憶散落在綠意盎然的草坪與溪畔步道上！本關全程為戶外動線，請跟著雕塑的線索從大墩文化中心散步到國美館。',
    questions: [
      {
        id: 's4-q1',
        order: 1,
        role: '國小生眼力搜查',
        prompt: '國美館是台灣唯一一座國家級美術館！在館外草坪欣賞朱銘大師的《太極系列》雕塑前，找找現場簡介：朱銘大師早期在苗栗家鄉是以哪一種傳統廟宇工藝拜師起家的？（兩個字：＿雕）',
        placeholder: '輸入兩個字（如：〇雕）',
        acceptedAnswers: ['木雕'],
        hint: '他最早跟著李金川師傅學習雕刻神像與廟宇裝飾，用的是「木」頭喔！',
        chainStory:
          '答對了！從傳統「木雕」一路走向世界級現代雕塑！接著在國美館寬闊的草坪上，找找最顯眼的紅色巨大物體！',
        clueImage: {
          src: './clues/s4.jpg',
          caption: '現場線索參考圖（文字已模糊遮罩，請至國美館草坪尋找太極雕塑與銘牌）',
          maskArea: 'bottom-left',
        },
      },
      {
        id: 's4-q2',
        order: 2,
        role: '國小生眼力搜查',
        prompt: '國美館草坪上有一顆非常搶眼的紅色蛋形大雕塑，這件作品名稱叫「紅色＿＿」？（填後兩字或全名皆可）',
        placeholder: '輸入作品名稱（如：〇〇 或 紅色〇〇）',
        acceptedAnswers: ['鐵蛋', '紅色鐵蛋'],
        hint: '名字聽起來像淡水名產，但它是紅色的喔！',
        chainStory:
          '哈哈，沒錯，就是可愛的《紅色鐵蛋》！接下來請走近國美館正門右側的牆面找找看。',
      },
      {
        id: 's4-q3',
        order: 3,
        role: '大小孩合作',
        prompt: '在國美館正門右側牆洞裡，有一件銅雕作品，作品銘牌名稱為「＿（Ⅰ）」，請問那個單字是什麼？',
        placeholder: '輸入一個中文字',
        acceptedAnswers: ['凝'],
        hint: '注意看銘牌上只有一個字，意思有「凝視、凝結」的感覺，左邊是兩點水「冫」。',
        chainStory:
          '好觀察力！《凝（Ⅰ）》靜靜守望著美術館入口。最後在戶外找到朱銘大師的太極雕塑，完成這關的藝文密碼！',
      },
      {
        id: 's4-q4',
        order: 4,
        role: '國中生解碼軍師',
        prompt: '軍師解碼：在國美館草坪找到朱銘大師《太極系列》中雙手交叉於胸前的經典雕塑《＿＿＿》（三個字），這三個字的第一個字本身就是一個數字！請將「作品三字名稱＋該字代表的阿拉伯數字」連寫（例如：一〇〇1）＝ ？',
        placeholder: '例如：一〇〇1',
        acceptedAnswers: ['十字手10'],
        hint: '朱銘在國美館草坪上的經典太極招式是「十字手」，第一個字「十」代表的數字就是 10！',
        chainStory:
          '藝術與文字密碼完美結合！「十字手10」解鎖完成，「綠川藝廊與雕塑記憶」拼圖到手！',
      },
    ],
  },
  {
    id: 'stage-5',
    stageNumber: 5,
    title: '國家漫畫博物館',
    shortTitle: '國家漫畫館',
    puzzlePieceName: '刑務演武與老樹記憶',
    addressFragment: '4',
    emoji: '⛩️',
    accentBg: 'bg-orange-100',
    accentBorder: 'border-orange-500',
    accentText: 'text-orange-900',
    transport: '搭乘公車至「臺中刑務所演武場」或「道禾六藝文化館」站下車。',
    openingHours: '戶外園區全天開放（全戶外動線，週二室內展館休館但戶外仍可通行解謎）。',
    introStory:
      '日治時期的木造宿舍群與老榕樹，如今化身為充滿奇幻想像的國家漫畫博物館！請在日式建築群中尋找武道與漫畫的記憶。',
    questions: [
      {
        id: 's5-q1',
        order: 1,
        role: '國小生眼力搜查',
        prompt: '抬頭看主要建築「演武場」的屋頂兩端鬼瓦，以及牆面徽章上，都刻著哪一個漢字？',
        placeholder: '輸入一個中文字',
        acceptedAnswers: ['武'],
        hint: '這裡以前是警察練習柔道與劍道的地方，叫作演「＿」場！',
        chainStory:
          '沒錯！大大的「武」字正氣凜然！接著繞到演武場後方，去拜訪園區裡最資深的綠色守護者。',
      },
      {
        id: 's5-q2',
        order: 2,
        role: '國小生眼力搜查',
        prompt: '演武場後方有一棵巨大的老樹，長滿氣根並緊緊抱住紅磚老屋，請問它是什麼樹？',
        placeholder: '輸入兩個字的樹名',
        acceptedAnswers: ['榕樹'],
        hint: '台灣最常見、會長出許多長長鬍鬚（氣根）乘涼的大樹！',
        chainStory:
          '答對了！老「榕樹」的氣根就像時光的手臂抱住紅磚屋。往園區中央走去，看看那片能倒映出日式老屋的水池！',
      },
      {
        id: 's5-q3',
        order: 3,
        role: '大小孩合作',
        prompt: '園區中央有一座像鏡子般倒映著日式木屋與藍天的淺水池，請問這座水池叫什麼名字？',
        placeholder: '輸入兩個字的水池名稱',
        acceptedAnswers: ['鏡湖'],
        hint: '因為水面平靜得像一面「鏡」子，所以叫「＿湖」。',
        chainStory:
          '就是「鏡湖」！水波閃閃發亮，映照出「國家漫畫博物館（COMICS）」的記憶碎片，準備計算最終密碼！',
      },
      {
        id: 's5-q4',
        order: 4,
        role: '國中生解碼軍師',
        prompt: '歷史深度解碼：這片日式木造建築群在日治時期（1937 年）原本叫做「臺中＿＿＿演武場」，當年是給警察與司獄官練習劍道、柔道的場所。請填入建築原名中間的三個字！',
        placeholder: '輸入三個中文字',
        acceptedAnswers: ['刑務所'],
        hint: '請找園區內的歷史沿革解說牌！日治時期的監獄稱為「＿＿所」。',
        chainStory:
          '沒錯，就是「臺中刑務所演武場」！從嚴肅的武道場轉型為充滿想像力的國家漫畫博物館，「刑務演武與老樹記憶」拼圖點亮！',
        clueImage: {
          src: './clues/s5.jpg',
          caption: '現場線索參考圖（文字已模糊遮罩，請至演武場前尋找木造解說牌）',
          maskArea: 'bottom-left',
        },
      },
    ],
  },
  {
    id: 'stage-6',
    stageNumber: 6,
    title: '科博館戶外區＆植物園',
    shortTitle: '科博＆植物園',
    puzzlePieceName: '演化科學與雨林記憶',
    addressFragment: '4',
    emoji: '🦋',
    accentBg: 'bg-teal-100',
    accentBorder: 'border-teal-500',
    accentText: 'text-teal-900',
    transport: '搭乘台灣大道幹線公車（300–310 路）至「科博館（專用道）」站下車即達。',
    openingHours: '戶外科學園區與植物園戶外區全天開放（室內展廳週一休館，本關為全戶外動線）。',
    introStory:
      '科學與自然的記憶正等著你們！從館前路的太陽時鐘出發，一路探索到植物園巨大的玻璃溫室吧！',
    questions: [
      {
        id: 's6-q1',
        order: 1,
        role: '國小生眼力搜查',
        prompt: '走在館前路往科博館大門的廣場上，有一座靠太陽影子來報時的古老科學儀器，請問它叫什麼？',
        placeholder: '輸入兩個字的儀器名稱',
        acceptedAnswers: ['日晷'],
        hint: '第一個字是「日」，第二個字讀作「ㄍㄨㄟˇ」（時間的軌道之意）。',
        chainStory:
          '答對了！「日晷」利用陽光測量時間的流動。接著穿過西屯路來到植物園，尋找一隻超大型的蝴蝶地標！',
      },
      {
        id: 's6-q2',
        order: 2,
        role: '國小生眼力搜查',
        prompt: '植物園熱帶雨林溫室門口有一座巨大的台灣特有種蝴蝶裝置藝術，牠叫做「珠光＿＿」？（填後兩字或全名皆可）',
        placeholder: '輸入後兩字或全名（如：〇〇 或 珠光〇〇）',
        acceptedAnswers: ['鳳蝶', '珠光鳳蝶', '珠光裳鳳蝶'],
        hint: '這是蘭嶼最珍貴的保育類大蝴蝶，屬於「鳳蝶」家族喔！',
        chainStory:
          '沒錯，就是閃耀著翡翠綠光的「珠光鳳蝶」！抬頭仰望牠身後那座外型酷似「六腳蜘蛛」的熱帶雨林玻璃溫室吧！',
      },
      {
        id: 's6-q3',
        order: 3,
        role: '大小孩合作',
        prompt: '植物園門口的「珠光鳳蝶」是台灣最珍貴的保育類大蝴蝶，請看看現場生態解說牌：牠在台灣最主要的野生棲息地是哪一座離島？（兩個字）',
        placeholder: '輸入兩個字離島名稱',
        acceptedAnswers: ['蘭嶼'],
        hint: '這座離島位在台灣東南方海域，以達悟族文化與「蘭」花聞名喔！',
        chainStory:
          '答對了，就是「蘭嶼」！接下來請仔細觀察科博館館前路的雙螺旋雕塑，準備進行科學密碼解碼！',
        clueImage: {
          src: './clues/s6.jpg',
          caption: '現場線索參考圖（文字已模糊遮罩，請至溫室門口大蝴蝶旁尋找生態牌）',
          maskArea: 'bottom-left',
        },
      },
      {
        id: 's6-q4',
        order: 4,
        role: '國中生解碼軍師',
        prompt: '科學軍師解碼：科博館館前路上有座巨大的人類生命密碼「＿＿＿」雙螺旋雕塑（三個英文字母），而植物園門口剛看到的「珠光鳳蝶」屬於昆蟲綱，昆蟲共有幾隻腳？請將「三個英文字母＋昆蟲腳數」連寫（例如：XYZ8）＝ ？',
        placeholder: '例如：XYZ8',
        acceptedAnswers: ['DNA6'],
        hint: '遺傳物質雙螺旋簡稱「DNA」，而所有昆蟲都有 6 隻腳（跟六腳蜘蛛溫室的腳數一樣多喔）！',
        chainStory:
          '「DNA6」密碼解開！「演化科學與雨林記憶」拼圖正式加入收集盤！',
      },
    ],
  },
  {
    id: 'stage-7',
    stageNumber: 7,
    title: '新光三越＆臺中國家歌劇院',
    shortTitle: '新光＆歌劇院',
    puzzlePieceName: '壺中居與曲牆記憶',
    addressFragment: '24',
    emoji: '🎭',
    accentBg: 'bg-indigo-100',
    accentBorder: 'border-indigo-500',
    accentText: 'text-indigo-900',
    transport: '搭乘幹線公車至「新光／遠百（專用道）」站下車，步行約 5 分鐘可達歌劇院。',
    openingHours: '新光三越 11:00–22:00；歌劇院週二至週日 11:30–21:00（歌劇院週一休館）。',
    closedBadge: '歌劇院週一休館',
    introStory:
      '七期重劃區的現代建築奇蹟裡，隱藏著伊東豊雄大師「會呼吸的建築」秘密。注意歌劇院週一休館喔！',
    questions: [
      {
        id: 's7-q1',
        order: 1,
        role: '國小生眼力搜查',
        prompt: '來到建築奇蹟「臺中國家歌劇院」，找找大廳或戶外導覽牆上的建築師介紹：這座會呼吸的「美聲涵洞」是由哪一位曾獲普立茲克建築獎的日本建築大師設計的？（四個字）',
        placeholder: '輸入四個中文字',
        acceptedAnswers: ['伊東豊雄', '伊東豐雄'],
        hint: '這位大師姓「伊東」，名字是「豊雄」（或繁體「豐雄」皆可）。',
        chainStory:
          '沒錯，就是「伊東豊雄」大師！走進歌劇院一樓大廳，摸摸看他設計的流動白色曲牆吧！',
        clueImage: {
          src: './clues/s7.jpg',
          caption: '現場線索參考圖（文字已模糊遮罩，請至歌劇院大廳導覽牆尋找建築師介紹）',
          maskArea: 'bottom-right',
        },
      },
      {
        id: 's7-q2',
        order: 2,
        role: '國小生眼力搜查',
        prompt: '走進歌劇院一樓大廳，摸摸看圓潤流動的白色曲牆，這裡面完全沒有哪一種 90 度的角？',
        placeholder: '輸入兩個字的角度名稱',
        acceptedAnswers: ['直角'],
        hint: '數學課學過的 90 度角，正方形的四個角都是這種角！',
        chainStory:
          '太神奇了！整棟建築幾乎找不到 90 度「直角」，就像天然洞窟一樣！接著搭電梯到頂樓的空中花園看看吧！',
      },
      {
        id: 's7-q3',
        order: 3,
        role: '大小孩合作',
        prompt: '來到歌劇院頂樓的「空中花園」，請問這裡位於幾樓（數字）＋ 屋頂上一個個圓形白色草丘洞口，看起來像「＿＿口」（兩字）？（無空格連寫）',
        placeholder: '輸入樓層數字＋兩字名稱（如：9〇〇）',
        acceptedAnswers: ['6火山'],
        hint: '空中花園在 6 樓；那些圓圓凹下去、像地球表面會噴發的地形叫「火山」口！寫成「6火山」。',
        chainStory:
          '「6火山」真是太貼切的形容！站在 6 樓空中花園吹風，現在請國中生軍師進行建築數字大合體！',
      },
      {
        id: 's7-q4',
        order: 4,
        role: '國中生解碼軍師',
        prompt: '建築軍師解碼：歌劇院內部沒有 90 度直角，建築師伊東豊雄將這座流動空間比喻為人類最原始的居住意象「美聲＿＿」（兩個字）；而歌劇院的門牌號碼「惠來路二段 ___ 號」正好是一個左右對稱的三位數迴文數！請將「兩字空間名稱＋三位數門牌」連寫（例如：〇〇202）＝ ？',
        placeholder: '例如：〇〇202',
        acceptedAnswers: ['涵洞101'],
        hint: '歌劇院核心設計理念是「美聲涵洞」；門牌是和台北最高大樓同名數字的「101」號！',
        chainStory:
          '「涵洞101」建築密碼破解成功！「壺中居與曲牆記憶」拼圖點亮！',
      },
    ],
  },
  {
    id: 'stage-8',
    stageNumber: 8,
    title: '東海大學・路思義教堂',
    shortTitle: '東海教堂',
    puzzlePieceName: '雙曲薄殼與鐘聲記憶',
    addressFragment: '120',
    emoji: '⛪',
    accentBg: 'bg-amber-100',
    accentBorder: 'border-amber-600',
    accentText: 'text-amber-950',
    transport: '搭乘台灣大道幹線公車（300–310 路）至「榮總／東海大學（專用道）」站下車，校內步行約 10 分鐘。',
    openingHours: '東海大學校園與教堂戶外區全天開放（全戶外動線，全年無休）。',
    introStory:
      '穿過綠樹成蔭的文理大道，貝聿銘與陳其寬大師設計的經典建築就在眼前！這是最後一塊主要記憶拼圖的所在地。',
    questions: [
      {
        id: 's8-q1',
        order: 1,
        role: '國小生眼力搜查',
        prompt: '繞著路思義教堂走一圈，看看這座沒有柱子的神奇教堂，是由幾片曲面牆壁靠在一起撐起來的？',
        placeholder: '輸入數字',
        acceptedAnswers: ['4'],
        hint: '前後左右各看一次，就像四片風帆互相靠在一起！',
        chainStory:
          '沒錯，就是 4 片雙曲拋物面牆壁！走近一點看看牆面上貼滿的閃亮金黃色琉璃瓦吧！',
      },
      {
        id: 's8-q2',
        order: 2,
        role: '國小生眼力搜查',
        prompt: '陽光照射下閃閃發亮的金黃色琉璃瓦，每一片是什麼幾何形狀？',
        placeholder: '輸入兩個字的形狀名稱',
        acceptedAnswers: ['菱形'],
        hint: '四條邊一樣長、斜斜的像鑽石或風箏一樣的形狀！',
        chainStory:
          '好眼力！一片片「菱形」琉璃瓦讓教堂在陽光下金光閃閃。接著看向教堂旁邊草坪上的高塔鐘樓！',
      },
      {
        id: 's8-q3',
        order: 3,
        role: '大小孩合作',
        prompt: '教堂旁邊有一座懸掛著百年大銅鐘的高塔，它的名字叫「＿＿＿鐘樓」（三個字）？',
        placeholder: '輸入三個字名稱',
        acceptedAnswers: ['畢律斯'],
        hint: '為了紀念第一任董事長畢律斯女士而命名，三個字念作「ㄅㄧˋ ㄌㄩˋ ㄙ」。',
        chainStory:
          '正確！「畢律斯鐘樓」的鐘聲已經陪伴東海一甲子。準備好進行最後一題的記憶密碼計算了嗎？',
      },
      {
        id: 's8-q4',
        order: 4,
        role: '國中生解碼軍師',
        prompt: '歷史深度解碼：東海大學路思義教堂於 1963 年落成，在 2019 年獲文化部正式指定升格為台灣最高等級的哪一種文化資產？（四個字：＿＿古蹟）',
        placeholder: '輸入四個中文字（如：〇〇古蹟）',
        acceptedAnswers: ['國定古蹟'],
        hint: '請查看教堂旁的古蹟紀念碑或解說牌！比「市定古蹟」更高一級、由國家指定的叫做「＿＿古蹟」。',
        chainStory:
          '「國定古蹟」完全正確！這座結合貝聿銘與陳其寬智慧的經典教堂，已成為台灣現代建築的國寶！',
        clueImage: {
          src: './clues/s8.jpg',
          caption: '現場線索參考圖（文字已模糊遮罩，請至教堂草坪尋找古蹟紀念石碑）',
          maskArea: 'bottom-left',
        },
      },
    ],
  },
  {
    id: 'stage-9',
    stageNumber: 9,
    isHidden: true,
    title: '加分挑戰關：追分車站',
    shortTitle: '追分(加分)',
    puzzlePieceName: '加分秘寶：追分成功車票',
    emoji: '🎫',
    accentBg: 'bg-yellow-100',
    accentBorder: 'border-yellow-500',
    accentText: 'text-yellow-950',
    transport: '搭乘台鐵海線或成追線區間車，至「追分車站」下車即達。',
    openingHours: '車站站體與月台全天開放（售票口服務時間依台鐵公告）。',
    introStory:
      '8 塊拼圖已湊齊終點 GPS 座標！本關為「加分挑戰關」（自由選擇前往）：若時間與體力允許，歡迎搭火車到百年木造「追分車站」解題並買一張「追分成功」紀念車票，可獲得額外加分喔！',
    questions: [
      {
        id: 's9-q1',
        order: 1,
        role: '國小生眼力搜查',
        prompt: '建於 1922 年的追分車站，是海線少數完整保留下來的木造老車站，請問它主要是用哪一種珍貴的台灣木材建造的？',
        placeholder: '輸入兩個字的木材名稱',
        acceptedAnswers: ['檜木'],
        hint: '走進站房時會聞到淡淡的木頭香氣，也是阿里山最有名的神木樹種喔！',
        chainStory:
          '答對了！百年「檜木」散發著時光的香氣。接著去看看車站最受學生與旅人歡迎的紀念車票吧！',
      },
      {
        id: 's9-q2',
        order: 2,
        role: '國小生眼力搜查',
        prompt: '從「追分」搭一站到隔壁的「成功」站，這張硬紙車票合起來寫著哪四個最吉祥的字？',
        placeholder: '輸入四字吉祥話',
        acceptedAnswers: ['追分成功'],
        hint: '起站「追分」＋ 迄站「成功」，考前必買的幸運車票！',
        chainStory:
          '「追分成功」四字閃閃發光！接著看看月台與路線圖，搞清楚追分車站往北和往南的下一站分別是哪裡！',
      },
      {
        id: 's9-q3',
        order: 3,
        role: '大小孩合作',
        prompt: '歷史小知識：追分車站的站名源自日文「おいわけ（Oiwake）」，意思是指海線鐵路與成追線鐵路在這裡怎麼樣了？（填入「分歧點」或「分岔」皆可）',
        placeholder: '輸入兩字或三字詞（如：〇〇點）',
        acceptedAnswers: ['分歧點', '分岔', '分叉', '分叉點'],
        hint: '請看看月台或車站內的歷史介紹牌！兩條鐵路線在這裡分開，日文漢字就叫做「追分」（＿＿點／分岔）。',
        chainStory:
          '答對了！原來「追分」就是鐵路「分歧點」的意思！現在準備完成這趟追分車站的終極密碼！',
        clueImage: {
          src: './clues/s9.jpg',
          caption: '現場線索參考圖（文字已模糊遮罩，請至追分車站月台尋找歷史看板）',
          maskArea: 'bottom-right',
        },
      },
      {
        id: 's9-q4',
        order: 4,
        role: '國中生解碼軍師',
        prompt: '終極軍師解碼：將整座追分車站的記憶密碼合而為一！請依序組合：「(1) 車站百年的珍貴木材名稱（兩字）」＋「(2) 追分到隔壁站的吉祥車票後半段（兩字）」＋「(3) 追分車站的門牌『王田里追分街＿＿號』（兩位數）」＝ ？（例如：松木大吉99）',
        placeholder: '例如：松木大吉99',
        acceptedAnswers: ['檜木成功13'],
        hint: 'Q1 的木材是「檜木」，Q2 車票後半段是「成功」，再抬頭或看看車站大門旁的門牌號碼「13」號！',
        chainStory:
          '「檜木成功13」終極密碼解鎖成功！台中八大時空記憶與追分成功秘寶已全部收入囊中！',
      },
    ],
  },
];

export const MAIN_STAGES = STAGES.filter((s) => !s.isHidden);
export const HIDDEN_STAGE = STAGES.find((s) => s.isHidden)!;
