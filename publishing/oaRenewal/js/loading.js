/**
 * 로딩 화면 : 첫 방문 판별, 스크롤 잠금·해제, 화면 제거
 * - head에서 실행한다. (body가 그려지기 전에 보여줄지 정한다)
 * - 스크롤 잠금은 html의 is-loading 클래스로 처리한다. (oatech.css)
 * - 개발 확인용 : 주소 뒤에 ?loading=on 을 붙이면 항상 보여준다.
 */
(function () {
    'use strict';

    var STORAGE_KEY = 'oatechLoadingShown';
    var root = document.documentElement;
    var isForced = new URLSearchParams(window.location.search).get('loading') === 'on';
    var isReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var isDone = false;

    // 저장소를 쓸 수 없는 환경에서는 첫 방문으로 본다
    function hasVisited() {
        try {
            return window.sessionStorage.getItem(STORAGE_KEY) === 'true';
        } catch (e) {
            return false;
        }
    }

    function saveVisit() {
        try {
            window.sessionStorage.setItem(STORAGE_KEY, 'true');
        } catch (e) {
            // 저장에 실패해도 화면 동작에는 영향이 없다
        }
    }

    // CSS 변수의 시간 값("0.5s", "500ms")을 ms로 바꾼다
    function getTime(name) {
        var value = window.getComputedStyle(root).getPropertyValue(name).trim();
        var number = parseFloat(value) || 0;

        return /ms$/.test(value) ? number : number * 1000;
    }

    function removeLoading() {
        var loading = document.getElementById('loading');

        if (loading) {
            loading.remove();
        }
    }

    // 로딩 화면 제거 + 스크롤 해제
    function finish() {
        if (isDone) {
            return;
        }

        isDone = true;
        removeLoading();
        root.classList.remove('is-loading');
    }

    var shouldShow = !isReducedMotion && (isForced || !hasVisited());

    saveVisit();

    if (!shouldShow) {
        document.addEventListener('DOMContentLoaded', removeLoading);
        return;
    }

    root.classList.add('is-loading');

    // 마지막 단계(페이드아웃)가 끝나면 제거한다
    document.addEventListener('animationend', function (event) {
        if (event.animationName === 'loading-fade-out') {
            finish();
        }
    });

    document.addEventListener('DOMContentLoaded', function () {
        // animationend가 오지 않아도 스크롤이 잠긴 채 남지 않게 한다
        var total = getTime('--load-in') + getTime('--load-fill') + getTime('--load-out');

        window.setTimeout(finish, total + 1000);
    });
}());
