document.addEventListener("DOMContentLoaded", () => {



  //배열로 ui 전부 가져옴
  var ui = document.querySelectorAll(".ui");

  //복사버튼에 각각 아이디를 부여
  for (var i = 0; i < ui.length; i++) {
    let btn = ui[i].querySelector(".copy");
    btn.id = "copyBtn" + i;
    console.log(ui, btn);
  }

  // 복사버튼의 아이디를 각각 가져오기
  var btns = document.querySelectorAll(".copy");
  //코드 copy script
  console.log(btns);

  btns.forEach(copyBtn => {
   
    new ClipboardJS(copyBtn, {
        target: function (trigger) {
        console.log("trigger", trigger); // 각각 버튼 타겟됨
        //각버튼의 복사할 컨테이너
          let codeContainer =copyBtn.nextElementSibling;
          console.log(codeContainer);
          let codeText = codeContainer.querySelector(
            "[data-clipboard-text]"
          ).innerHTML; // 복사되는 텍스트
          codeContainer.dataset.value = codeText;
          return codeContainer;
        },
      });
    
      //DOMContentLoaded End
    });
    

  });

  
// 페이지네이션 (PC 클릭·키보드, 모바일 터치는 모두 click 이벤트로 처리)
document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll(".pagination").forEach(pagination => {
    // 첫 번째는 '이전', 마지막은 '다음', 그 사이는 페이지 번호
    const items = Array.from(pagination.querySelectorAll(".page-item"));
    const prev = items[0];
    const next = items[items.length - 1];
    const pages = items.slice(1, -1);
    let current = Math.max(pages.findIndex(page => page.classList.contains("active")), 0);

    // '이전', '다음' 버튼의 비활성 상태 변경
    function setDisabled(item, disabled) {
      const link = item.querySelector(".page-link");
      item.classList.toggle("disabled", disabled);
      if (disabled) {
        link.setAttribute("aria-disabled", "true");
        link.setAttribute("tabindex", "-1");
      } else {
        link.removeAttribute("aria-disabled");
        link.removeAttribute("tabindex");
      }
    }

    // 선택한 페이지로 이동
    function goTo(index) {
      current = Math.min(Math.max(index, 0), pages.length - 1);

      pages.forEach((page, i) => {
        page.classList.toggle("active", i === current);
        if (i === current) {
          page.setAttribute("aria-current", "page");
        } else {
          page.removeAttribute("aria-current");
        }
      });

      setDisabled(prev, current === 0);
      setDisabled(next, current === pages.length - 1);
    }

    pagination.addEventListener("click", event => {
      const link = event.target.closest(".page-link");
      if (!link) return;
      event.preventDefault();

      const item = link.closest(".page-item");
      if (item.classList.contains("disabled")) return;

      if (item === prev) goTo(current - 1);
      else if (item === next) goTo(current + 1);
      else goTo(pages.indexOf(item));
    });

    goTo(current);
  });
});
