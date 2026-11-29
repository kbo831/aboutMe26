export default{
    name : 'ContactModalSection', 
    props: {
            show: Boolean
        },
    methods: {
        copyEmail() {
            navigator.clipboard.writeText('kbo8311@gmail.com');
            alert('이메일이 복사 완료');
        },
        copyCall() {
            navigator.clipboard.writeText('010-2747-6924');
            alert('전화번호 복사 완료');
        }
    },
    emits: ['close'],
    template : `

    <div v-if="show" class="contact-modal">
        <div class="modal-content">
            <h2>연락</h2>
                        <!-- skip-card -->
            <div class="skip-card">
                <button href="#" class="link second-card" title="전화번호 복사"  @click="copyCall">
                    <div class="link-inner">
                        <h3 class="bold ">
                            전화
                        </h3>
                        <span class="bg bg02"></span>
                    </div>
                </button>
                <button href="#" class="link third-card" title="이메일 복사"  @click="copyEmail">
                    <div class="link-inner">
                        <h3 class="bold ">
                            이메일
                        </h3>
                        <span class="bg bg03"></span>
                    </div>
                </button>
            </div>
            <!-- skip-card -->


            <button  class="btn basic-btn" @click="$emit('close')">
                닫기
            </button>
          </div>
    </div>

    `


}