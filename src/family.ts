import { pair, question, type Lesson, type Word } from './model';

const glossary = `aunt|մորաքույր, հորաքույր|ɑːnt|my aunt’s bag|My aunt’s bag is by the door.
uncle|քեռի, հորեղբայր|ˈʌŋkəl|an uncle and an aunt|One of my uncles lives in Vanadzor.
cousin|զարմիկ, զարմուհի|ˈkʌzən|my older cousin|My older cousin brought the photo album.
grandparents|տատիկ և պապիկ|ˈɡrænpeərənts|visit my grandparents|I visit my grandparents on Sundays.
relative|ազգական|ˈrelətɪv|a close relative|A close relative is coming for lunch.
family photo|ընտանեկան լուսանկար|ˈfæməli ˈfəʊtəʊ|take a family photo|We usually take a family photo after lunch.
bring|բերել|brɪŋ|bring a dessert|Can you bring a dessert on Sunday?
belong to|պատկանել|bɪˈlɒŋ tə|belong to my cousin|The blue scarf belongs to my cousin.
leave behind|թողնել, մոռանալ|liːv bɪˈhaɪnd|leave a bag behind|I left my bag behind after lunch.
pick up|վերցնել, գնալ վերցնելու|pɪk ˈʌp|pick up a bag|I can pick up my bag after work.
blue scarf|կապույտ շարֆ|bluː skɑːf|a dark blue scarf|I found a dark blue scarf on the chair.
name tag|անվան պիտակ|ˈneɪm tæɡ|a name tag inside|There’s a name tag inside the bag.
keep in touch|կապը պահպանել|kiːp ɪn ˈtʌtʃ|keep in touch with relatives|We keep in touch by phone.
next door|հարևան տանը, կողքի դռան հետևում|ˌnekst ˈdɔː|live next door|My uncle lives next door.
mine|իմը|maɪn|it’s mine|The blue umbrella is mine.
whose|ո՞ւմ|huːz|whose notebook|Whose notebook is on the table?`;

export const familyWords: Word[] = glossary.split('\n').map(row => {
 const [word, hy, ipa, collocation, example] = row.split('|');
 return {id:word, word, hy, ipa, collocation, example, module:3, level:'A2'};
});

const q = (id:string, skill:Parameters<typeof question>[1], prompt:string, answers:string|string[], explain:string, options?:string[], rule?:string, order?:string[]) =>
 question('family-'+id, skill, prompt, answers, explain, options, rule, order);

export const familyLesson: Lesson = {
 id:'family-possessives', module:3, title:pair('Ընտանիք և պատկանելություն','Family and possessions'),
 goal:pair('Ներկայացրու ընտանիքի անդամներին, հարցրու՝ ում է պատկանում որևէ իր, և պայմանավորվիր՝ երբ այն վերցնել։ Գործածիր my bag, mine և Anna’s bag ձևերը։','Introduce relatives, ask who owns an object, and arrange to pick it up. Use forms such as my bag, mine and Anna’s bag.'),
 rules:['possessives'],
 words:familyWords,
 review:[
  q('review-routine','grammar','Complete: My uncle usually ___ (bring) dessert.','brings','My uncle-ը he է. ներկա պարզ ժամանակում bring-ին ավելացրու -s։',undefined,'present'),
  q('review-time','grammar','Complete: I can come ___ six o’clock.','at','Կոնկրետ ժամից առաջ գործածիր at, իսկ օրից առաջ՝ on։',undefined,'prepositions'),
 ],
 reading:{
  text:`On Sundays, Lilit’s family often has lunch at her aunt’s flat. Her aunt makes soup, and her uncle usually brings bread. This Sunday, Lilit’s cousin Aram brought some old family photos. In one photo, their grandparents were standing outside a small house. Lilit asked, “Was that your house?” Her grandmother smiled. “No, ours was next door.”

After lunch, Lilit found two things by the door: a dark blue scarf and a canvas bag. She called out, “Whose scarf is this?” Aram put on his coat and looked at the scarf. “It’s mine,” he said. The bag had a name tag inside. It belonged to Lilit’s aunt, so Lilit put it on a chair in the kitchen.`,
  questions:[
   q('read-1','reading','What did Aram bring for the family to look at?','Old family photos.','Երկրորդ նախադասությունից անմիջապես հետո ասվում է, որ Արամն ընտանեկան հին լուսանկարներ էր բերել։',['Old family photos.','Bread and soup.','A new scarf.']),
   q('read-2','reading','Where was the grandparents’ house in relation to the house in the photo?','Next door.','«Ours was next door» նշանակում է, որ նրանց տունը լուսանկարում պատկերված տան կողքին էր։',['Across the street.','Next door.','In the same building.']),
   q('read-3','reading','How did Lilit know whose bag it was?','She saw a name tag.','Պայուսակի ներսում անվան պիտակ կար։',['She saw a name tag.','Aram told her.','She recognised the colour.']),
  ],
 },
 listening:{
  text:`Hi, Lilit. It’s Anna. Thanks again for lunch. I think I left my umbrella behind. Mine is grey, with a short wooden handle. The black one by the door is your uncle’s. Could you check the chair next to the kitchen window? I think I put mine there. If you find it, can I pick it up on Tuesday? I finish work at five, so I can be at your flat at six. Just send me a quick message.`,
  questions:[
   q('listen-1','listening','Why is Anna calling?','She wants to get her umbrella back.','Աննան կարծում է, որ հովանոցը թողել է Լիլիթի մոտ և ուզում է վերցնել այն։',['She wants to get her umbrella back.','She wants to order lunch.','She wants to borrow a bag.']),
   q('listen-2','listening','Which umbrella belongs to Anna?','The grey one with a wooden handle.','Աննան ասում է՝ «Mine is grey, with a short wooden handle»։',['The black one with a wooden handle.','The grey one with a wooden handle.','The blue one with a long handle.']),
   q('listen-3','listening','When can Anna pick it up?','On Tuesday at six.','Հինգին նա ավարտում է աշխատանքը, իսկ Լիլիթի տուն կարող է գալ երեքշաբթի ժամը վեցին։',['On Tuesday at five.','On Sunday at six.','On Tuesday at six.']),
  ],
 },
 speaking:{
  title:'Return a lost object',
  prompt:pair('Պատկերացրու, որ ընտանեկան ճաշից հետո երկու իր գտար։ Նկարագրիր դրանք, հարցրու՝ ումն են, և առաջարկիր վերցնելու օր ու ժամ։ Խոսիր 45–60 վայրկյան։','You found two things after a family lunch. Describe them, ask who owns them and suggest a time to pick them up. Speak for 45–60 seconds.'),
  target:'45–60 seconds', cues:['Whose … is this?','It might be …’s.','Can you pick it up on … at …?'],
  model:`Hi, Aram. After lunch I found a blue scarf and a canvas bag by the door. Is the scarf yours? Mine is green. I think the bag is Anna’s because her name is on the tag. Can you pick up the scarf on Tuesday at six? I can bring Anna’s bag to her on Sunday.`,
 },
 writing:{
  title:'A message about a lost item',
  prompt:pair('Գրիր 45–65 բառանոց հաղորդագրություն։ Ասա՝ որտեղ գտար իրը, նկարագրիր այն, ճշտիր՝ արդյոք զրուցակցինն է, և առաջարկիր հանդիպման օր ու ժամ։','Write a 45–65 word message. Say where you found the item, describe it, check who owns it and suggest a day and time to meet.'),
  target:'45–65 words', cues:['Place and two details','A possessive form','Day and time'],
  model:`Hi Anna, I found a grey umbrella next to the kitchen window after lunch. It has a wooden handle. Is it yours? The black one by the door is my uncle’s. If you want, you can pick up the grey one at my flat on Tuesday at six. Please let me know if that works for you.`,
 },
 practice:[
  q('practice-form','grammar','Choose the form: “This is ___ photo.”','our','Photo գոյականից առաջ դրվում է our։ Ours-ը գործածվում է առանձին։',['our','ours','us'],'possessives'),
  q('practice-correct','grammar','Correct: “This scarf is her.”','This scarf is hers','Գոյականը չենք կրկնում, ուստի her-ի փոխարեն պետք է hers։',undefined,'possessives'),
  q('practice-order','grammar','Put the words in order.','Whose bag is that?','Whose-ը դրվում է bag-ից առաջ, իսկ is-ը՝ whose bag-ից հետո։',undefined,'possessives',['that','bag','Whose','is']),
  q('practice-phrase','vocabulary','Which phrase means «գնալ որևէ իր վերցնելու»?','pick up','Pick up-ը այս համատեքստում նշանակում է իրի հետևից գնալ ու վերցնել այն։',['leave behind','pick up','keep in touch']),
 ],
 assessment:[
  q('test-1','grammar','Complete with a possessive pronoun: “That bag belongs to me. It’s ___.”','mine','Mine-ը իմն է, գործածվում է առանց հաջորդող գոյականի։',undefined,'possessives'),
  q('test-2','grammar','One aunt owns the key. Choose the matching sentence.','It’s my aunt’s key.','Եզակի aunt-ից հետո ավելացրու ’s, ապա՝ key գոյականը։',['It’s my aunts’ key.','It’s my aunt’s key.','It’s my aunt key.'],'possessives'),
  q('test-3','grammar','Complete: “Both of my cousins share this room. It’s my ___ room.”','cousins’','Cousins-ը հոգնակի է և վերջանում է s-ով։ Պատկանելությունը ցույց տվող ապաթարցը դրվում է s-ից հետո։',["cousin’s","cousins’","cousins’s"],'possessives'),
  q('test-4','grammar','Complete with the question word: “___ umbrella is this?”','Whose','Whose-ը հարցնում է՝ ում է պատկանում իրը։ Who’s նշանակում է who is կամ who has։',undefined,'possessives'),
  q('test-5','vocabulary','“I left my scarf behind” means…','I went away without my scarf.','Leave behind նշանակում է որևէ տեղ թողնել իրը և գնալ առանց դրա։',['I went away without my scarf.','I bought a scarf.','I gave my scarf to someone.']),
  q('test-6','grammar','Choose the natural time phrase: “I’ll pick it up ___.”','on Friday at six','Օրից առաջ գործածիր on, իսկ ժամից առաջ՝ at։',['at Friday on six','in Friday at six','on Friday at six'],'prepositions'),
 ],
 glossary:{standing:'կանգնած',outside:'դրսում',smiled:'ժպտաց',ours:'մերը',canvas:'բրեզենտե',belonged:'պատկանում էր',tag:'պիտակ',brought:'բերեց',scarf:'շարֆ',coat:'վերարկու',handle:'բռնակ',wooden:'փայտե'},
};
