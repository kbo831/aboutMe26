import {ref}  from 'vue';
import AboutSection from '../../components/content/About.js';
import PortfolioSection from '../../components/content/Portfolio.js';
import PublishingSection from '../../components/content/Publishing.js';
import DevelopmentSection from '../../components/content/Development.js';
import TimeLineSection from '../../components/content/TimeLine.js';
import JobFitSection from '../../components/content/JobFit.js';

export default {
    name : 'ContentSection',
    components: {
        'about-section': AboutSection,
        'portfolio-section': PortfolioSection,
        'publishing-section': PublishingSection,
        'development-section': DevelopmentSection,
        'timeLine-section' : TimeLineSection,
        
        //추가할 섹션 작성
    },
    setup(){
        return {};
    },
    template:`
    <div class="content">
        <about-section></about-section>
        <timeLine-section></timeLine-section>
        <portfolio-section></portfolio-section>
        <publishing-section></publishing-section>
        <development-section></development-section>
    </div>
    `
};