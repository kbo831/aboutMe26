import {ref}  from 'vue';
import AboutSection from '../../components/content/About.js';
import PublishingSection from '../../components/content/Publishing.js';
import DesignSection from '../../components/content/Design.js';
import VideoSection from '../../components/content/Video.js';
import DevelopmentSection from '../../components/content/Development.js';
import TimeLineSection from '../../components/content/TimeLine.js';
import JobFitSection from '../../components/content/JobFit.js';

export default {
    name : 'ContentSection',
    components: {
        'about-section': AboutSection,
        'publishing-section': PublishingSection,
        'design-section': DesignSection,
        'video-section': VideoSection,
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
        <design-section></design-section>
        <publishing-section></publishing-section>
        <video-section></video-section>
        <development-section></development-section>
        <timeline-section></timeline-section>
    </div>
    `
};