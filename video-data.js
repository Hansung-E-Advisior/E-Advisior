// 교육혁신팀 EP.01, EP.02 화면에 나온 분반. 학기 필터는 시연용이다.
const sections=[
 ['C119','모빌리티 기초실험','송봉섭','수F','혜103','미래모빌리티공학과','자율주행',1,2,'#38ab8a'],
 ['C115','자동차인공지능시스템','이상현','월E 수E','서240','미래모빌리티공학과','자율주행',3,3,'#215f8b'],
 ['C113','자율주행차실험','송봉섭','월F','혜103','미래모빌리티공학과','자율주행',2,2,'#70d7a0'],
 ['X490','과학과 철학','이진희','월C 수C','혜209','영역별교양','',3,3,'#e2e2e2'],
 ['X489','과학기술과 법','나지원','수D 금D','연암105','영역별교양','',3,3,'#bcbcbc'],
 ['C125','공업수학A','박승설','월F 목F','원539','전자공학과'],
 ['C126','공업수학A','최영우','월F 목F','성203','전자공학과'],
 ['C124','공업수학A','류주연','월F 목F','원228','전자공학과'],
 ['C035','공업수학G','구형원','화C 금C','원535','전자공학과'],
 ['G007','산업수학','신동욱','화C 금C','팔311','수학과','산업수학과 문제해결'],
 ['B090','IE인공지능네트워크','김재훈','월E 수E','팔323','산업공학과','산업인공지능 핵심기술과 응용'],
 ['J055','프랑스 문화산업','손정훈','화E 금E','다106','불어불문학과','프랑스의 문화산업']
];
const sectionInfo=new Map();
for(const [code,title,prof,time,room,dept,abc='',points=3,hours=3,paint='#cfe3ff'] of sections){
 const n=title+' · '+code;
 meetings.push([n,dept==='영역별교양'?dept:'전공과목',prof,time,room,paint]);
 sectionInfo.set(n,{code,title,dept,abc,points,hours,lang:code==='C115'?'영어':'한국어',cert:code==='B090'?'Y':'N'});
 if(!courses.includes(title))courses.push(title)
}
const chipCourses=blocks[15].slice(1);
const label=n=>sectionInfo.get(n)?.title||n;
const videoSet=meetings.slice(6,11).map(r=>r[0]);
const timeAt=p=>{let mins=540+'ABCDEFGHIJ'.indexOf(p)*90;return Math.floor(mins/60)+':'+String(mins%60).padStart(2,'0')};
