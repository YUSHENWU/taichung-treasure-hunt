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

export interface Question {
  id: string;
  order: 1 | 2 | 3 | 4;
  role: PlayerRole;
  prompt: string;
  placeholder: string;
  acceptedAnswers: string[];
  hint: string;
  chainStory: string;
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
          '沒錯，是勤勞的「螞蟻」！牠們正朝著宮原眼科閃亮的大門前進。抬起頭看看那對特別的門把吧！',
      },
      {
        id: 's1-q3',
        order: 3,
        role: '大小孩合作',
        prompt: '觀察宮原眼科大門門把上的數字密碼！門把外側與內側各有一組數字，請用「較大的數字」減去「較小的數字」，結果等於多少？',
        placeholder: '輸入計算後的數字',
        acceptedAnswers: ['20'],
        hint: '仔細找找大門門把內側與外側分別刻著什麼三位數，把大的減去小的就是答案喔！',
        chainStory:
          '差值正是 20！推開大門走進挑高大廳，抬頭望向天井上方，找找看那幅大大的紅色剪紙字裝飾，準備進行最終密碼計算！',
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
        prompt: '偵探團記憶大串聯！請依序組合三個現場線索：「(1) 湖心亭屋頂尖頂數」＋「(2) 望月亭匾額『曲奏迎神』的最後一個字」＋「(3) 孔子銅像旁那對神社遺留銅像的動物名稱（一字）」，寫成 3 碼通關密語（例如：5神虎）＝ ？',
        placeholder: '例如：5神虎',
        acceptedAnswers: ['2神馬'],
        hint: '湖心亭有 2 個尖頂、匾額最後一字是「神」，再看看孔子銅像旁邊站著的一對動物銅像是什麼動物喔！',
        chainStory:
          '解碼成功！「2神馬」開啟了記憶鎖，「湖心雙亭與古蹟記憶」拼圖成功歸位！',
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
        prompt: '站在大成殿外望向正中央神龕牌位，上面寫著「大成至聖先師」之後，緊接著是哪四個字？',
        placeholder: '輸入四個中文字',
        acceptedAnswers: ['孔子神位'],
        hint: '牌位全文共十字：「大成至聖先師＿＿＿＿」。',
        chainStory:
          '完全正確！「孔子神位」莊嚴肅穆。最後抬頭看看大成殿內的四字橫匾「＿＿至善」，準備進行最終密碼解鎖！',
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
        prompt: '從大墩文化中心往國立臺灣美術館方向走，會跨過一條清澈的小河，請問這條河叫「＿＿川」？（填完整河名或第一個字皆可）',
        placeholder: '輸入完整河名或第一個字（如：〇川 或 〇）',
        acceptedAnswers: ['梅川', '梅'],
        hint: '台中舊城區有四條知名的河川：綠川、柳川、麻園頭溪，還有一條和「梅花」同名的川！',
        chainStory:
          '答對了！跨過「梅川」就進入國美館寬闊的戶外雕塑園區啦！快找找草坪上最顯眼的紅色巨大物體！',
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
        prompt: '軍師解碼：國家漫畫博物館的英文是「COMICS」。如果把英文字母依序編號（A=1, B=2, C=3...），請問「COMICS」這 6 個字母中，在字母表排序「最前面」的是哪一個字母，它代表數字幾？（請寫出字母與數字，例如：A1）＝ ？',
        placeholder: '例如：A1',
        acceptedAnswers: ['C3'],
        hint: '依序檢查 C、O、M、I、C、S 這幾個字母，排在字母表最前面的是 C（A=1, B=2, C=3）。',
        chainStory:
          '「C3」字母密碼解鎖成功！「刑務演武與老樹記憶」拼圖閃亮點亮！',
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
        prompt: '圍繞這座被暱稱為「六腳蜘蛛」的玻璃溫室觀察一圈，撐起整個巨大穹頂的外部大鋼骨塔柱一共有幾組？',
        placeholder: '輸入數字',
        acceptedAnswers: ['6'],
        hint: '外號都叫「六腳蜘蛛」了，數數看撐住玻璃屋頂的大鋼骨腳柱有幾組！',
        chainStory:
          '6 組巨大鋼骨塔柱穩穩撐起整座雨林！現在請國中生軍師結合館前路雙螺旋 DNA 雕塑的線索來解碼！',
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
        prompt: '先經過新光三越台中中港店，找找看它的門牌號碼是「臺灣大道三段 ___ 號」？',
        placeholder: '輸入三位數字',
        acceptedAnswers: ['301'],
        hint: '數字介於 300 到 305 之間，很像「300 多 1 號」。',
        chainStory:
          '沒錯，臺灣大道三段 301 號！接著穿過市政北七路，走進造型像巨大酒壺的「臺中國家歌劇院」！',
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
        prompt: '軍師解碼：路思義教堂是由世界級華裔建築大師「＿＿＿」（三個字）與陳其寬共同設計，他的英文姓氏是「PEI」。請問「PEI」這三個字母中，在英文字母表（A 到 Z）順序排在「最後面」的是哪一個字母？請寫出「建築師三字中文姓名＋該大寫字母」（例如：王小明Z）＝ ？',
        placeholder: '例如：王小明Z',
        acceptedAnswers: ['貝聿銘P'],
        hint: '設計羅浮宮金字塔的大師是「貝聿銘」，在 P、E、I 三個字母中，順序最靠後的是第 16 個字母 P！',
        chainStory:
          '「貝聿銘P」完美解開！「雙曲薄殼與鐘聲記憶」拼圖點亮！如果這是第 8 塊拼圖，中央的隱藏關卡即將開啟！',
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
        prompt: '在追分車站路線圖上：沿著海線「往北」的下一站，以及「往南跨過大肚溪」後的下一站，依序是哪兩站？（請依序填入兩站站名）',
        placeholder: '依序輸入兩站站名（如：〇〇〇〇 或 〇〇 〇〇）',
        acceptedAnswers: ['大肚彰化', '大肚 彰化', '大肚、彰化'],
        hint: '往北（山海線北上方向）是「大肚」站，往南跨過大肚溪進入彰化縣的第一站就是「彰化」站！',
        chainStory:
          '路線完全掌握！「大肚」與「彰化」正是海線與山線在追分交會的關鍵。現在進行整趟尋寶旅程的終極密碼計算！',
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
