// Ideas for the big picture that grow out of a few questions. {0}, {1} and {2} are the answers.
// Both languages stand side by side, because the endings of Turkish words have to fit the sentence.
export const GUIDES = [
  { id: 'exile',
    en: { t: 'A people finds a new home', s: '{0} build a new life {1} after {2}', q: [['Who are they?', 'Villagers', 'The last of an old royal house', 'Monks of a silenced order'], ['Where do they settle?', 'on islands of ice', 'in the ruins of an older city', 'at the edge of a cursed forest'], ['What did they leave behind?', 'a drought without end', 'a war nobody won', 'a broken oath']] },
    tr: { t: 'Bir halk yeni bir yurt bulur', s: '{0}, {2} ardından {1} yeni bir hayat kurar', q: [['Onlar kim?', 'Köylüler', 'Eski hanedanın son üyeleri', 'Susturulmuş bir tarikatın keşişleri'], ['Nereye yerleşirler?', 'buz adalarında', 'daha eski bir şehrin yıkıntılarında', 'lanetli bir ormanın kıyısında'], ['Neyin ardından? ("… ardından" diye okunacak)', 'bitmeyen bir kuraklığın', 'kimsenin kazanmadığı bir savaşın', 'bozulan bir yeminin']] } },
  { id: 'crown',
    en: { t: 'One crown for all', s: '{0} come under one crown, and {1} is the price', q: [['Who is joined together?', 'Rival river cities', 'Five feuding clans', 'Two kingdoms at war'], ['What does it cost them?', 'their old gods', 'the truth about the first king', 'every free harbour']] },
    tr: { t: 'Herkese tek taç', s: '{0} tek bir taç altında birleşir, bunun bedeli {1} olur', q: [['Kimler birleşir?', 'Birbirine rakip nehir şehirleri', 'Kan davalı beş klan', 'Savaşan iki krallık'], ['Bedeli ne olur?', 'eski tanrıların unutulması', 'ilk kral hakkındaki gerçek', 'bütün özgür limanların kapanması']] } },
  { id: 'force',
    en: { t: 'Something new changes everything', s: '{0} changes the world, and {1} lose their place in it', q: [['What arrives?', 'A magic anyone can learn', 'A faith without priests', 'The printing press'], ['Who loses their place?', 'the old wizards', 'the noble houses', 'the keepers of secrets']] },
    tr: { t: 'Yeni bir şey her şeyi değiştirir', s: '{0} dünyayı değiştirir ve {1} yerini kaybeder', q: [['Gelen şey ne?', 'Herkesin öğrenebildiği bir büyü', 'Rahipsiz bir inanç', 'Matbaa'], ['Kim yerini kaybeder?', 'eski büyücüler', 'soylu aileler', 'sır saklayanlar']] } },
  { id: 'rise',
    en: { t: 'Rise and fall', s: '{0} rises from {1} and falls because of {2}', q: [['What rises?', 'An empire', 'A city of thieves', 'An order of knights'], ['Where does it come from?', 'the ashes of another', 'a single village', 'a promise between two children'], ['What brings it down?', 'its own pride', 'a debt it forgot', 'its youngest heir']] },
    tr: { t: 'Yükseliş ve çöküş', s: '{0} {1} doğar, {2} yüzünden yıkılır', q: [['Yükselen ne?', 'Bir imparatorluk', 'Bir hırsızlar şehri', 'Bir şövalye tarikatı'], ['Nereden doğar? ("… doğar" diye okunacak)', 'bir başkasının küllerinden', 'tek bir köyden', 'iki çocuğun birbirine verdiği sözden'], ['Ne yüzünden yıkılır?', 'kendi kibri', 'unuttuğu bir borç', 'en genç varisi']] } },
  { id: 'sleep',
    en: { t: 'Something sleeps nearby', s: '{0} sleeps {1}, and a whole people builds its life around it', q: [['What sleeps?', 'A dragon', 'A forgotten god', 'A giant of stone'], ['Where?', 'under the mountain', 'on the floor of the sea', 'beneath the royal palace']] },
    tr: { t: 'Yakında bir şey uyuyor', s: '{0} {1} uyur ve bütün bir halk hayatını onun çevresinde kurar', q: [['Uyuyan ne?', 'Bir ejderha', 'Unutulmuş bir tanrı', 'Taştan bir dev'], ['Nerede?', 'dağın altında', 'denizin dibinde', 'sarayın temellerinde']] } },
  { id: 'gone',
    en: { t: 'Something is gone for good', s: '{0} vanishes, and {1} must learn to live without it', q: [['What vanishes?', 'Magic', 'The sun', 'The language of the birds'], ['Who has to go on?', 'the last school of wizards', 'three neighbouring kingdoms', 'a people of sailors']] },
    tr: { t: 'Bir şey sonsuza dek yok olur', s: '{0} yok olur ve {1} onsuz yaşamayı öğrenmek zorunda kalır', q: [['Yok olan ne?', 'Büyü', 'Güneş', 'Kuşların dili'], ['Kim onsuz devam eder?', 'son büyücü okulu', 'komşu üç krallık', 'denizci bir halk']] } },
];
export const fillIn = (s, a) => { const t = s.replace(/\{(\d)\}/g, (_, i) => (a[i] || '').trim() || '…'); return t; };
