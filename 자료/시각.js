// 2026-2 학업이수가이드 PDF 10쪽의 강의 시각. 월·수·목은 75분 묶음, 화·금은 50분. 주말은 30분 칸으로 추정한다.
// 원래 칸 번호(1교시=0, 1교시 뒤 반=1)를 9시부터 30분을 1로 센 실제 시각으로 바꾼다.
{const long=[[0,3,540,615],[3,6,630,705],[6,9,720,795],[9,12,810,885],[12,15,900,975],[15,18,990,1065],[18,21,1080,1155],[21,24,1165,1240],[24,27,1245,1320]],
 short=[540,600,660,720,780,840,900,960,1020,1080,1135,1190,1245,1300].map((s,i)=>[2*i,2*i+2,s,s+50]);
 const at=(d,k)=>{const h=(d===0||d===2||d===3?long:d===1||d===4?short:[]).find(([a,b])=>k>=a&&k<b);if(!h)return [540+k*30,570+k*30];const [a,b,s,e]=h;return [s+30*(k-a),k===b-1?e:s+30*(k-a+1)]};
 const seen=new Set;for(const c in HSU.sections)for(const s in HSU.sections[c])for(const x of HSU.sections[c][s]){if(seen.has(x[2]))continue;seen.add(x[2]);for(const y of x[2]){const [d,a,b]=y;y[1]=(at(d,a)[0]-540)/30;y[2]=(at(d,b-1)[1]-540)/30}}}
