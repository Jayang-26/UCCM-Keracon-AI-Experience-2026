
window.UCCM_CONFIG = {
  /* Question shown after a patient is selected; the answer is recorded and the
     patient's video then plays. Icons are drawn in app.js. */
  questions: {
    detect: {
      eyebrow: 'MODEL 1 · DETECT',
      title: 'Choose your answer:',
      lead: 'Look at the patient image, then tap one answer to start the video.',
      answers: [
        { label: 'Infection', sub: 'Active corneal infection', icon: 'infection' },
        { label: 'Edema', sub: 'Corneal edema', icon: 'edema' },
        { label: 'Scar', sub: 'Corneal scar', icon: 'scar' }
      ]
    },
    differentiate: {
      eyebrow: 'MODEL 2 · DIFFERENTIATE',
      title: 'What do you think this is?',
      lead: 'Look at the patient image, then tap one answer to start the video.',
      answers: [
        { label: 'Fungal', sub: 'Fungal keratitis', icon: 'fungal' },
        { label: 'Bacterial', sub: 'Bacterial keratitis', icon: 'bacterial' },
        { label: 'Others', sub: 'Another cause', icon: 'other' }
      ]
    },
    course: {
      eyebrow: 'PREDICTED COURSE ON FOLLOW-UP',
      title: 'What do you think will happen to this patient?',
      lead: 'Based on the tomography trend shown, what is your assessment?',
      answers: [
        { label: 'Will progress', sub: 'Ectasia expected to advance, with further steepening or thinning on follow-up', icon: 'progress' },
        { label: 'Will stay stable', sub: 'No clinically significant change in curvature or thickness expected on follow-up', icon: 'stable' }
      ]
    }
  },

  experiences: {
    infection: {
      title: 'AI Corneal Infection Classifier',
      logo: './assets/logos/infection_home.png',
      description: 'Select a model to explore.',
      options: [
        {
          label: 'Model 1 · Detect',
          code: 'MODEL 1 · DETECT',
          question: 'detect',
          image: './assets/models/model1_detect.png',
          cases: [
            {
              label: 'Patient A',
              code: 'MODEL 1 · PATIENT A',
              video: 'infection_model_1_case_a.mp4',
              image: './assets/cases/infection_model1_case_a.jpg'
            },
            {
              label: 'Patient B',
              code: 'MODEL 1 · PATIENT B',
              video: 'infection_model_1_case_b.mp4',
              image: './assets/cases/infection_model1_case_b.jpg'
            },
            {
              label: 'Patient C',
              code: 'MODEL 1 · PATIENT C',
              video: 'infection_model1_case_c.mp4',
              image: './assets/cases/infection_model1_case_c.jpg'
            }
          ]
        },
        {
          label: 'Model 2 · Differentiate',
          code: 'MODEL 2 · DIFFERENTIATE',
          question: 'differentiate',
          image: './assets/models/model2_differentiate.png',
          cases: [
            {
              label: 'Patient A',
              code: 'MODEL 2 · PATIENT A',
              video: 'infection_model_2_case_a.mp4',
              image: './assets/cases/infection_model2_case_a.jpg'
            },
            {
              label: 'Patient B',
              code: 'MODEL 2 · PATIENT B',
              video: 'infection_model_2_case_b.mp4',
              image: './assets/cases/infection_model2_case_b.jpg'
            }
          ]
        },
        {
          label: 'Model 3 · Determine',
          code: 'MODEL 3 · DETERMINE',
          video: 'infection_model_3.mp4',
          image: './assets/models/model3_monitor.png'
        }
      ]
    },

    kerato: {
      title: 'Keratoconus Progression Classifier',
      logo: './assets/logos/keratoconus_home.png',
      description: 'Select a patient to explore.',
      question: 'course',
      options: [
        {
          label: 'Patient A',
          code: 'KERATOCONUS · PATIENT A',
          video: 'keratoconus_video_1.mp4',
          image: './assets/cases/keratoconus_case_a.png'
        },
        {
          label: 'Patient B',
          code: 'KERATOCONUS · PATIENT B',
          video: 'keratoconus_video_2.mp4',
          image: './assets/cases/keratoconus_case_b.png'
        },
        {
          label: 'Patient C',
          code: 'KERATOCONUS · PATIENT C',
          video: 'keratoconus_video_4.mp4',
          image: './assets/cases/keratoconus_case_c.png'
        }
      ]
    },

    kpop: {
      title: 'Keratoplasty Outcome Prediction Model',
      logo: './assets/logos/keratoplasty_home.png',
      options: [
        {
          label: 'KPOP Workflow',
          code: 'KPOP WORKFLOW',
          video: 'kpop_workflow.mp4',
          image: './assets/logos/keratoplasty_home.png'
        }
      ]
    }
  }
};
