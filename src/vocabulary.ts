import { familyWords } from './family';
import type { Word } from './model';

// Each row is a headword, Eastern Armenian gloss, British IPA, collocation and contextual example.
const sets = [
`introduce yourself|ներկայանալ|ˌɪntrəˈdjuːs jəˈself|introduce yourself to the class|Please introduce yourself to the class.
first name|անուն|ˈfɜːst neɪm|ask for a first name|My first name is Lilit.
surname|ազգանուն|ˈsɜːneɪm|spell your surname|Could you spell your surname?
classmate|համադասարանցի, համակուրսեցի|ˈklɑːsmeɪt|a new classmate|I met a new classmate this morning.
neighbour|հարևան|ˈneɪbə|a friendly neighbour|My neighbour works at the hospital.
student|ուսանող|ˈstjuːdənt|a university student|My brother is a university student.
live|ապրել|lɪv|live near the centre|We live near the city centre.
study|սովորել, ուսումնասիրել|ˈstʌdi|study English|I study English in the evening.
work|աշխատել|wɜːk|work in a café|He works in a small café.
speak|խոսել|spiːk|speak three languages|Does your sister speak three languages?
language|լեզու|ˈlæŋɡwɪdʒ|a foreign language|English is a foreign language for me.
come from|ծագումով լինել|kʌm frəm|come from Armenia|My parents come from Armenia.
in common|ընդհանուր|ɪn ˈkɒmən|have a lot in common|We have a lot in common.
interested in|հետաքրքրված լինել|ˈɪntrəstɪd ɪn|be interested in films|She is interested in old films.
nice to meet you|ուրախ եմ ծանոթանալու համար|naɪs tə ˈmiːt juː|It’s nice to meet you|Hi, I’m Mark. Nice to meet you!`,
`wait|սպասել|weɪt|wait for a friend|I usually wait for a friend by the door.
outside|դրսում|ˌaʊtˈsaɪd|wait outside|They are waiting outside.
at the moment|այս պահին|ət ðə ˈməʊmənt|be busy at the moment|I am busy at the moment.
busy|զբաղված|ˈbɪzi|be busy with work|She is busy with work this week.
look for|փնտրել|lʊk fɔː|look for your keys|I am looking for my keys.
carry|տանել|ˈkæri|carry a bag|He is carrying a heavy bag.
wear|կրել, հագին ունենալ|weə|wear a coat|She is wearing a blue coat.
sit|նստել|sɪt|sit by the window|I am sitting by the window.
talk|խոսել, զրուցել|tɔːk|talk to a colleague|He is talking to a colleague.
choose|ընտրել|tʃuːz|choose a seat|You can choose a seat near the front.
queue|հերթ|kjuː|join a queue|Please join the queue at the counter.
counter|սպասարկման սեղան|ˈkaʊntə|at the counter|You can pay at the counter.
order|պատվիրել|ˈɔːdə|order a coffee|We want to order a coffee.
pavement|մայթ|ˈpeɪvmənt|on the pavement|People are standing on the pavement.
temporary|ժամանակավոր|ˈtempərəri|a temporary job|She has a temporary job this summer.`,
`umbrella|հովանոց|ʌmˈbrelə|take an umbrella|Take an umbrella if it rains.
flat|բնակարան|flæt|rent a flat|We rent a flat near the station.
building|շենք|ˈbɪldɪŋ|an old building|Our office is in an old building.
entrance|մուտք|ˈentrəns|the main entrance|Meet me at the main entrance.
key|բանալի|kiː|a spare key|There is a spare key in the drawer.
drawer|դարակ|drɔː|open a drawer|Could you open the top drawer?
furniture|կահույք|ˈfɜːnɪtʃə|a piece of furniture|We bought a piece of furniture for the flat.
equipment|սարքավորումներ|ɪˈkwɪpmənt|sports equipment|The club has new sports equipment.
lamp|լամպ|læmp|switch on a lamp|Switch on the lamp by the sofa.
shelf|դարակաշարի դարակ|ʃelf|on the top shelf|The cups are on the top shelf.
notice|հայտարարություն|ˈnəʊtɪs|read a notice|Read the notice by the door.
available|ազատ, հասանելի|əˈveɪləbəl|a room is available|A small room is available now.
rent|վարձել, վարձավճար|rent|rent a room|She wants to rent a room.
information|տեղեկություն|ˌɪnfəˈmeɪʃən|get more information|Ask at reception for more information.
advice|խորհուրդ|ədˈvaɪs|a piece of advice|My teacher gave me a useful piece of advice.`,
`miss|բաց թողնել, չհասցնել|mɪs|miss the bus|I missed the bus on Monday.
catch|հասցնել նստել|kætʃ|catch a train|We caught the last train home.
ticket|տոմս|ˈtɪkɪt|buy a ticket|I bought a ticket online.
platform|գնացքի կառամատույց|ˈplætfɔːm|from platform two|The train left from platform two.
leave|մեկնել, հեռանալ|liːv|leave the station|The coach left the station at nine.
arrive|ժամանել|əˈraɪv|arrive at the station|They arrived at the station before noon.
trip|ուղևորություն|trɪp|take a day trip|We took a day trip to Dilijan.
map|քարտեզ|mæp|check the map|I checked the map before I left.
get lost|մոլորվել|ɡet lɒst|get lost in town|We got lost in the old town.
find|գտնել|faɪnd|find your way|He found his way back to the hotel.
luckily|բարեբախտաբար|ˈlʌkɪli|luckily for us|Luckily, the shop was still open.
later|ավելի ուշ|ˈleɪtə|a few minutes later|The bus arrived a few minutes later.
return|վերադառնալ|rɪˈtɜːn|return home|We returned home after dinner.
spend|անցկացնել, ծախսել|spend|spend the afternoon|She spent the afternoon by the lake.
take a photo|լուսանկարել|teɪk ə ˈfəʊtəʊ|take a photo of the view|We took a photo of the lake.`,
`wake up|արթնանալ|weɪk ʌp|wake up early|I wake up early on weekdays.
get ready|պատրաստվել|ɡet ˈredi|get ready for work|I get ready for work at eight.
have breakfast|նախաճաշել|hæv ˈbrekfəst|have breakfast at home|We usually have breakfast at home.
commute|կանոնավոր գնալ աշխատանքի կամ դասի|kəˈmjuːt|commute by bus|My sister commutes by bus.
weekday|աշխատանքային օր|ˈwiːkdeɪ|on weekdays|I don’t cook lunch on weekdays.
usually|սովորաբար|ˈjuːʒuəli|usually leave early|I usually leave early.
rarely|հազվադեպ|ˈreəli|rarely eat out|We rarely eat out during the week.
often|հաճախ|ˈɒfən|often walk home|I often walk home after work.
on time|ճիշտ ժամանակին|ɒn taɪm|arrive on time|She always arrives on time.
take a break|ընդմիջում անել|teɪk ə breɪk|take a short break|I take a short break after lunch.
task|առաջադրանք|tɑːsk|finish a task|I try to finish one task before lunch.
schedule|ժամանակացույց|ˈʃedjuːl|follow a schedule|I follow a schedule at work.
regular|կանոնավոր|ˈreɡjələ|a regular routine|A regular routine helps me sleep.
instead|փոխարենը|ɪnˈsted|walk instead|If it’s sunny, I walk instead.
go to bed|քնելու գնալ|ɡəʊ tə bed|go to bed late|They often go to bed late.`,
`appointment|նշանակված հանդիպում, ժամադրություն|əˈpɔɪntmənt|make an appointment|I need to make an appointment with the dentist.
change|փոխել|tʃeɪndʒ|change an appointment|Could I change my appointment?
available|ազատ, հասանելի|əˈveɪləbəl|be available on Friday|Are you available on Friday?
slot|ազատ ժամ, ժամանակահատված|slɒt|an available slot|There is an available slot at four.
cancel|չեղարկել|ˈkænsəl|cancel a meeting|We had to cancel our meeting.
confirm|հաստատել|kənˈfɜːm|confirm the time|Please confirm the time by text.
calendar|օրացույց|ˈkælɪndə|check your calendar|Check your calendar before you reply.
deadline|վերջնաժամկետ|ˈdedlaɪn|meet a deadline|I worked late to meet a deadline.
during|ընթացքում|ˈdjʊərɪŋ|during the week|I study during the week.
before|առաջ, մինչև|bɪˈfɔː|before lunch|Call me before lunch.
after|հետո|ˈɑːftə|after class|We meet after class on Mondays.
early|շուտ|ˈɜːli|arrive early|Please arrive ten minutes early.
late|ուշ|leɪt|run late|I am running late this morning.
meet up|հանդիպել|miːt ʌp|meet up with friends|I meet up with friends at weekends.
reminder|հիշեցում|rɪˈmaɪndə|set a reminder|Set a reminder for tomorrow morning.
reschedule|այլ ժամի կամ օրվա տեղափոխել|ˌriːˈʃedjuːl|reschedule an appointment|Can I reschedule my appointment for next week?`,
`tidy|հավաքել, կարգի բերել|ˈtaɪdi|tidy your room|I tidy my room on Saturday.
do the laundry|լվացք անել|duː ðə ˈlɔːndri|do the laundry weekly|We do the laundry once a week.
wash up|ամանները լվանալ|wɒʃ ʌp|wash up after dinner|I wash up after dinner.
put away|հավաքել ու տեղը դնել|pʊt əˈweɪ|put away the dishes|Could you put away the dishes?
take out|դուրս հանել|teɪk aʊt|take out the rubbish|I take out the rubbish on Mondays.
rubbish|աղբ|ˈrʌbɪʃ|a bag of rubbish|There’s a bag of rubbish by the door.
share|կիսել|ʃeə|share a flat|I share a flat with my cousin.
housework|տնային գործեր|ˈhaʊswɜːk|do the housework|We do the housework at weekends.
messy|թափթփված|ˈmesi|a messy kitchen|We came home to a messy kitchen.
quiet|լուռ, հանգիստ|ˈkwaɪət|a quiet room|I study better in a quiet room.
comfortable|հարմարավետ|ˈkʌmftəbəl|a comfortable chair|This is the most comfortable chair.
spacious|ընդարձակ|ˈspeɪʃəs|a spacious living room|Their apartment has a spacious living room.
compare|համեմատել|kəmˈpeə|compare two options|Let’s compare the two options.
prefer|նախընտրել|prɪˈfɜː|prefer a smaller flat|I prefer a smaller flat near work.
take turns|հերթով անել|teɪk tɜːnz|take turns cooking|We take turns cooking dinner.`,
`plan ahead|նախապես պլանավորել|plæn əˈhed|plan ahead for the week|I plan ahead for the week on Sunday.
priority|առաջնահերթություն|praɪˈɒrəti|a top priority|Sleep is my top priority this week.
habit|սովորություն|ˈhæbɪt|build a habit|I want to build a habit of reading.
manage|կառավարել, կարողանալ|ˈmænɪdʒ|manage your time|It’s hard to manage your time when you work and study.
make time for|ժամանակ հատկացնել|meɪk taɪm fə|make time for friends|I try to make time for friends.
put off|հետաձգել|pʊt ɒf|put off a task|Don’t put off an important task.
focus on|կենտրոնանալ|ˈfəʊkəs ɒn|focus on one task|I focus on one task at a time.
rest|հանգստանալ|rest|rest after work|I rest for an hour after work.
active|ակտիվ, շարժուն|ˈæktɪv|stay active|Walking helps me stay active.
balance|հավասարակշռություն|ˈbæləns|a healthy balance|I want a healthy balance between work and rest.
free time|ազատ ժամանակ|friː taɪm|in your free time|What do you do in your free time?
relax|թուլանալ, հանգստանալ|rɪˈlæks|relax at home|I usually relax at home on Friday.
enjoy|հաճույք ստանալ|ɪnˈdʒɔɪ|enjoy reading|My friend enjoys reading after work.
avoid|խուսափել|əˈvɔɪd|avoid checking emails|I avoid checking emails late at night.
stick to|հավատարիմ մնալ, պահպանել|stɪk tə|stick to a plan|I can stick to a plan if it is realistic.`,
];

const links: Record<string,[string,string?,string?]> = {
 'classmate':['A person in the same class as you.','fellow student'],
 'neighbour':['Someone who lives near you.'],
 'busy':['Having a lot of things to do.','occupied','free'],
 'temporary':['Lasting for a short time.','short-term','permanent'],
 'queue':['A line of people waiting for something.','line'],
 'entrance':['The door or opening through which you go into a place.','entry','exit'],
 'furniture':['Objects such as tables, chairs and beds.'],
 'available':['Free to meet, use or buy.','free','unavailable'],
 'miss':['To be too late to get a bus or train.','fail to catch','catch'],
 'arrive':['To get to a place at the end of a journey.','reach','leave'],
 'trip':['A journey to a place and back again.','journey'],
 'weekday':['Any day from Monday to Friday.'],
 'usually':['On most occasions.','normally','rarely'],
 'often':['Many times or regularly.','frequently','rarely'],
 'deadline':['The latest time by which something must be done.','due date'],
 'reminder':['A message or alert to help you remember something.'],
 'confirm':['To say that an arrangement is definite.','verify'],
 'early':['Before the expected time.','ahead of time','late'],
 'late':['After the expected time.','behind schedule','early'],
 'tidy':['To make a place neat.','straighten up','mess up'],
 'messy':['Untidy or dirty.','untidy','tidy'],
 'quiet':['Making very little noise.','silent','noisy'],
 'spacious':['Having a lot of room.','roomy','cramped'],
 'priority':['Something more important than other things.'],
 'habit':['Something you do regularly, often without thinking.','routine'],
 'put off':['To delay something until later.','postpone','bring forward'],
 'relax':['To become calmer and less worried.','unwind','tense up'],
 'avoid':['To stay away from something or to choose not to do it.'],
};

export const wordSets: Word[][] = sets.map((set, i) => set.split('\n').map(line => {
 const [word,hy,ipa,collocation,example] = line.split('|');
 const [definition,synonym,antonym] = links[word] ?? [];
 return { id:word, word, hy, ipa, collocation, example, module:i < 4 ? 1 : 2, level:'A2', definition,synonym,antonym };
}));

const supplementary = `community|համայնք|kəˈmjuːnəti|local community|The garden is open to the local community.|A2+
volunteer|կամավոր|ˌvɒlənˈtɪə|work as a volunteer|My cousin works as a volunteer at the library.|A2+
tool|գործիք|tuːl|borrow a tool|You can borrow a tool from the garden cupboard.|A2+
plant|բույս, տնկել|plɑːnt|plant tomatoes|We’re going to plant tomatoes in May.|A2+
grow|աճեցնել, աճել|ɡrəʊ|grow vegetables|I grow vegetables in a small garden.|A2+
empty|դատարկ|ˈempti|empty space|We turned an empty space into a garden.|A2+
borrow|պարտքով կամ ժամանակավոր վերցնել|ˈbɒrəʊ|borrow tools|You can borrow tools for the afternoon.|A2+
lend|ժամանակավորապես տալ|lend|lend someone a book|Could you lend me that book until Friday?|A2+
look after|խնամել, հոգ տանել|lʊk ˈɑːftə|look after plants|We take turns looking after the plants.|A2+
schedule a meeting|ժողով նշանակել|ˈʃedjuːl ə ˈmiːtɪŋ|schedule a meeting for Friday|They scheduled a meeting for Friday morning.|A2+
membership|անդամակցություն|ˈmembəʃɪp|apply for membership|You can apply for membership online.|B1
repair|վերանորոգել, վերանորոգում|rɪˈpeə|carry out a repair|The volunteer showed me how to repair my radio.|B1
loose|թուլացած, ամուր չամրացված|luːs|a loose wire|We found a loose wire next to the battery.|B1
replace|փոխարինել|rɪˈpleɪs|replace a broken part|You may need to replace the broken part.|B1
throw away|դեն նետել|θrəʊ əˈweɪ|throw away old clothes|Don’t throw away clothes you can repair.|A2+
recycle|վերամշակել|ˌriːˈsaɪkəl|recycle electrical items|Ask the shop how to recycle a broken charger.|B1
take part in|մասնակցել|teɪk pɑːt ɪn|take part in a meeting|More than twenty students took part in the meeting.|B1
equipment loan|սարքավորման ժամանակավոր տրամադրում|ɪˈkwɪpmənt ləʊn|an equipment loan scheme|The library has an equipment loan scheme.|B1
benefit|օգուտ, առավելություն|ˈbenɪfɪt|one major benefit|One major benefit is a lower cost.|B1
proposal|առաջարկ, առաջարկվող ծրագիր|prəˈpəʊzəl|discuss a proposal|The student council discussed a proposal for the room.|B1
budget|բյուջե, նախատեսված միջոցներ|ˈbʌdʒɪt|a limited budget|We have a limited budget for new equipment.|B1
drawback|թերություն, բացասական կողմ|ˈdrɔːbæk|a possible drawback|One possible drawback is the lack of space.|B1
justify|հիմնավորել|ˈdʒʌstɪfaɪ|justify your choice|Give two reasons to justify your choice.|B1
reserve|ամրագրել|rɪˈzɜːv|reserve a room|We reserved a room for the discussion.|B1`;
const extraWords:Word[]=supplementary.split('\n').map(line=>{
 const [word,hy,ipa,collocation,example,level]=line.split('|');
 return {id:word,word,hy,ipa,collocation,example,level:level as Word['level'],module:17};
});

export const coreWords = [...new Map([...wordSets.flat(),...extraWords,...familyWords].map(w=>[w.id,w])).values()];
