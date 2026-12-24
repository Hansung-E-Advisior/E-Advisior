// 홈·발견·조합 비교 화면은 같은 프로젝트 표지를 공유한다.
const projectCovers = ['festival', 'spending', 'localfilm', 'chip', 'package', 'bus'];
function projectArt(index) {
  return `<img src="covers/${projectCovers[index]}.webp" alt="" decoding="async" width="1536" height="1024">`;
}
