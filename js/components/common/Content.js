import {ref}  from 'vue';
import AboutSection from '../../components/content/About.js';
import PublishingSection from '../../components/content/Publishing.js';
import DesignVideoSection from '../../components/content/DesignVideo.js';
import DevelopmentSection from '../../components/content/Development.js';
import TimeLineSection from '../../components/content/TimeLine.js';
import JobFitSection from '../../components/content/JobFit.js';

export default {
    name : 'ContentSection',
    components: {
        'about-section': AboutSection,
        'publishing-section': PublishingSection,
        'design-video-section': DesignVideoSection,
        'development-section': DevelopmentSection,
        'timeline-section' : TimeLineSection,
        
        //추가할 섹션 작성
    },
    setup(){
        return {};
    },
    template:`
    <div class="content">
        <about-section></about-section>
        <design-video-section></design-video-section>
        <publishing-section></publishing-section>
        <development-section></development-section>
        <timeline-section></timeline-section>
    </div>
    `
};