/* 검사 문항: 각 축 6개(정방향 3개 / 역방향 3개). 문항과 direction은 함께 수정하세요. */
window.FOLK_QUESTIONS = [
  {id:1,axis:'EI',direction:1,text:'새로운 사람들과 대화하면 에너지가 생긴다.'},
  {id:2,axis:'SN',direction:1,text:'새로운 과제를 이해할 때 구체적인 사례부터 살펴본다.'},
  {id:3,axis:'TF',direction:1,text:'결정을 내릴 때 일관된 기준과 논리적 근거를 우선 살핀다.'},
  {id:4,axis:'JP',direction:1,text:'일을 시작하기 전에 순서와 마감 일정을 정해 둔다.'},
  {id:5,axis:'EI',direction:-1,text:'생각을 정리하려면 혼자만의 조용한 시간이 필요하다.'},
  {id:6,axis:'SN',direction:-1,text:'지금 보이는 사실보다 앞으로 펼쳐질 가능성을 떠올리는 편이다.'},
  {id:7,axis:'TF',direction:-1,text:'의견이 다를 때 상대방이 중요하게 여기는 가치부터 이해하려 한다.'},
  {id:8,axis:'JP',direction:-1,text:'상황이 바뀌면 처음 세운 계획을 유연하게 바꾸는 것이 편하다.'},
  {id:9,axis:'EI',direction:1,text:'아이디어를 말로 나누는 과정에서 생각이 더 잘 정리된다.'},
  {id:10,axis:'SN',direction:1,text:'검증된 방법과 실제 경험을 참고하는 편이다.'},
  {id:11,axis:'TF',direction:1,text:'문제 해결안을 비교할 때 객관적인 장단점을 따져 본다.'},
  {id:12,axis:'JP',direction:1,text:'해야 할 일을 미리 끝내 두면 마음이 편하다.'},
  {id:13,axis:'EI',direction:-1,text:'여럿이 모인 자리에서도 먼저 관찰하고 신중하게 말하는 편이다.'},
  {id:14,axis:'SN',direction:-1,text:'서로 관련 없어 보이는 정보에서 새로운 연결점을 찾는 것이 즐겁다.'},
  {id:15,axis:'TF',direction:-1,text:'선택이 사람들과 관계에 미칠 영향을 중요하게 고려한다.'},
  {id:16,axis:'JP',direction:-1,text:'결정을 확정하기 전에 여러 선택지를 열어 두는 편이다.'},
  {id:17,axis:'EI',direction:1,text:'낯선 활동도 사람들과 함께 시작하면 한결 편하다.'},
  {id:18,axis:'SN',direction:1,text:'설명을 들을 때 실제 절차와 세부 내용을 확인하고 싶다.'},
  {id:19,axis:'TF',direction:1,text:'피드백을 줄 때 개선에 필요한 사실과 기준을 명확히 전달하려 한다.'},
  {id:20,axis:'JP',direction:1,text:'일정과 역할이 정해져 있을 때 과제에 집중하기 쉽다.'},
  {id:21,axis:'EI',direction:-1,text:'활발하게 사람을 만난 뒤에는 혼자 쉬는 시간이 필요하다.'},
  {id:22,axis:'SN',direction:-1,text:'정해진 절차의 세부 내용보다 전체적인 의미와 흐름에 관심이 간다.'},
  {id:23,axis:'TF',direction:-1,text:'피드백을 줄 때 상대의 감정과 상황에 맞춰 표현하는 편이다.'},
  {id:24,axis:'JP',direction:-1,text:'과제를 진행하면서 새로운 방식이나 선택을 시험해 보는 편이다.'}
];
/* 검사 버전은 결과 비교 시 서로 다른 문항을 구분하는 식별값입니다. */
window.FOLK_VERSION = '2.0.0';
window.FOLK_AXES = [
  {key:'EI',left:'E',right:'I',leftLabel:'외향',rightLabel:'내향',title:'에너지 방향'},
  {key:'SN',left:'S',right:'N',leftLabel:'감각',rightLabel:'직관',title:'정보 인식'},
  {key:'TF',left:'T',right:'F',leftLabel:'사고',rightLabel:'감정',title:'판단 기준'},
  {key:'JP',left:'J',right:'P',leftLabel:'판단',rightLabel:'인식',title:'생활 방식'}
];
/* 1~5점 응답을 -2~+2로 전환하고 역문항을 반대로 계산합니다. 50%는 동률입니다. */
window.scoreFolk = function(answers) {
  if (!Array.isArray(answers) || answers.length !== 24 || answers.some(v => !Number.isInteger(v) || v < 1 || v > 5)) throw new Error('24문항에 모두 답해 주세요.');
  const scores = {}, ties = [];
  let type='';
  for (const axis of FOLK_AXES) {
    const items=FOLK_QUESTIONS.filter(q=>q.axis===axis.key);
    const sum=items.reduce((total,q)=>total+(answers[q.id-1]-3)*q.direction,0);
    const left=Math.round(50+50*sum/(items.length*2));
    scores[axis.key]={left,right:100-left,raw:sum};
    if(sum===0) ties.push(axis.key);
    type+=sum>=0?axis.left:axis.right;
  }
  return {type,scores,ties};
};
