// 섹션 css를 head에 한 번만 추가하고, 적용이 끝나면 resolve (롤링 너비 계산은 css 적용 뒤에 해야 정확함)
export default (fileName) =>
  new Promise((resolve) => {
    let link = document.querySelector(`link[href*="${fileName}"]`);
    if (link && link.sheet) return resolve();
    if (!link) {
      link = document.createElement("link"); //태그 생성
      link.rel = "stylesheet";
      link.href = `./assets/css/content/${fileName}`;
      document.head.appendChild(link); //head 태그에 추가
    }
    link.addEventListener("load", resolve, { once: true });
    link.addEventListener("error", resolve, { once: true });
  });
