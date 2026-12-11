import { pair, question, type ProductionTask, type Question } from './model';

export const checkpointRead = `Ani usually studies at home on Wednesday, but this week the building is noisy. Her neighbour is painting his flat, so she is working at the library. On Wednesday morning, she took her brother’s notebook by mistake. It looked like hers, but his name was inside. Ani sent him a message at lunchtime. Her brother replied that he could pick up the notebook after his class at four. Ani suggested meeting outside the library at half past four because she had a meeting until four fifteen.`;

export const checkpointListen = `Hi Ani, it’s David. My class finished early, but I can’t come to the library just yet. I need to pick up Mum’s bag from our aunt’s flat. Can we meet outside the library at five instead? If you have to leave before then, please give my notebook to the librarian. Mine is green and has my name inside. The blue one is yours. See you later!`;

const q = (n:number,...args:Parameters<typeof question> extends [string,...infer A]?A:never):Question => question('a2-check-'+n,...args);

export const checkpointQuestions = [
 q(1,'reading','Why is Ani working at the library this week?','Her building is noisy.','Սովորաբար Անին տանն է սովորում։ Այս շաբաթ շենքում աղմուկ կա։',['Her building is noisy.','She forgot her library card.','Her brother asked her to go.']),
 q(2,'reading','What helped Ani identify the notebook?','Her brother’s name was inside.','Տետրերը նման էին, բայց ներսում եղբոր անունն էր գրված։',['It was a different size.','Her brother’s name was inside.','It had a photograph inside.']),
 q(3,'listening','What time does David suggest now?','At five.','Դավիթը հարցնում է՝ «Can we meet outside the library at five instead?»։',['At four.','At half past four.','At five.']),
 q(4,'listening','What should Ani do if she leaves before David arrives?','Give his notebook to the librarian.','Դավիթը խնդրում է տետրը հանձնել գրադարանավարին, եթե Անին ստիպված լինի ավելի շուտ դուրս գալ։',['Take it to their aunt’s flat.','Give his notebook to the librarian.','Leave both notebooks outside.']),
 q(5,'grammar','Use study: On Wednesdays she usually ___ at home.','studies','Usually-ն ցույց է տալիս սովորություն։ She ենթակայի հետ study-ը դառնում է studies։',undefined,'present'),
 q(6,'grammar','Complete using the verb paint: Her neighbour ___ his flat this week.','is painting','This week-ն այստեղ ժամանակավոր գործողություն է ցույց տալիս։ Կազմիր is + բայի -ing ձևը։',undefined,'continuous'),
 q(7,'grammar','Correct the question: “Did she took his notebook?”','Did she take his notebook?','Did-ը ցույց է տալիս անցյալը, իսկ հիմնական բայը մնում է take ձևով։',undefined,'past'),
 q(8,'grammar','It’s David’s green notebook. The green one is ___.','his','David-ի համար պատկանելություն ցույց տվող ձևը his է, այդ թվում՝ առանց հաջորդող գոյականի։',['he','him','his'],'possessives'),
 q(9,'grammar','Choose the natural time phrase: “Let’s meet ___.”','on Wednesday at five','Շաբաթվա օրվա հետ գործածիր on, իսկ կոնկրետ ժամի հետ՝ at։',['at Wednesday on five','on Wednesday at five','in Wednesday in five'],'prepositions'),
 q(10,'vocabulary','“Can I pick it up?” means…','Can I come and collect it?','Pick up նշանակում է գնալ որևէ իր վերցնելու։',['Can I come and collect it?','Can I send you my address?','Can I write my name on it?']),
];

export const checkpointWriting:ProductionTask = {
 title:'Change a meeting time',
 prompt:pair('Գրիր 50–70 բառանոց հաղորդագրություն ընկերոջդ։ Նկարագրիր՝ ինչ եղավ, նշիր, որ կարծում ես՝ քո մոտ նրա իրն է, և առաջարկիր հանդիպելու նոր օր կամ ժամ։','Write a 50–70 word message to a friend. Say what happened, describe something you think belongs to them and suggest a new day or time to meet.'),
 target:'50–70 words',
 cues:['Past event','Possessive and description','New time and place'],
 model:'Hi Mari, I took your black bag by mistake yesterday. Mine is the same size, but yours has a red key ring inside. Could we meet outside the library on Thursday at six instead of Wednesday? I have class until five thirty. If that time is difficult, I can leave the bag with Lilit.',
};

export const checkpointSpeaking:ProductionTask = {
 title:'A short voicemail',
 prompt:pair('Առանց գրավոր տեքստ կարդալու՝ 45–60 վայրկյանանոց ձայնային հաղորդագրություն թող։ Նկարագրիր քո կորցրած իրն ու ասա՝ որտեղ թողեցիր այն։ Առաջարկիր վերցնելու կոնկրետ օր ու ժամ։','Leave a 45–60 second voicemail without reading a script. Describe a lost item, say where you left it and offer a specific time to pick it up.'),
 target:'45–60 seconds',
 cues:['It’s …','I left it …','Could I pick it up …?'],
 model:'Hi, it’s Nare. I think I left my notebook on your desk yesterday. Mine is green, and my name is inside. The blue one is your brother’s. Could I pick it up after work on Friday? I can come at half past six. Please call me if that time doesn’t work for you.',
};
