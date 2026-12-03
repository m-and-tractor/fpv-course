/* Site configuration. Only public values here — never the Supabase secret key or R2 keys.
   COURSE_SB_URL / COURSE_SB_KEY — Supabase project and its public (publishable) key: accounts, groups, progress.
   COURSE_GATE — the Cloudflare Worker that hands out lessons, pictures and videos (private R2 bucket) to approved learners only.
   COURSE_CONTENT — current name of the private content bundle (set by build_content.py).
   COURSE_VIDEO_BASE — lesson videos, through the gate.
   COURSE_VIDEOS — videos already uploaded (file names without .mp4); other lessons show "Відео додається".
   COURSE_REVIEW — true while the course is being reviewed: all lessons and tests are open. */
window.COURSE_SB_URL = 'https://vecyoytevyusfuitexjm.supabase.co';
window.COURSE_SB_KEY = 'sb_publishable_ROrjuejpmX0CXcEa0LBGUg_Kai6i9j6';
window.COURSE_GATE = 'https://fpv-course-gate.vd-fpv-course.workers.dev';
window.COURSE_VIDEO_BASE = window.COURSE_GATE + '/v/';
window.COURSE_VIDEOS = ['intro-i02', 'm01-l01', 'm01-l02', 'm01-l03', 'm01-l04', 'm01-l05', 'm01-l06', 'm01-l07', 'm01-l08', 'm01-l09', 'm01-l10', 'm01-l12', 'm02-l01', 'm02-l02', 'm03-l01', 'm031-l01', 'm031-l02', 'm04-l02', 'm04-l04', 'm05-l01', 'm05-l03', 'm05-l04', 'm05-l05', 'm06-l02', 'm06-l04', 'm06-l05', 'm06-l06', 'm06-l09', 'm06-l12', 'm06-l13'];
window.COURSE_REVIEW = true;
window.COURSE_VIDEO_SIZES = {"intro-i02": [37847101, 17200049], "m01-l01": [11958576, 5170384], "m01-l02": [23547935, 11413211], "m01-l03": [22603459, 10800030], "m01-l04": [12883233, 6438463], "m01-l05": [70759743, 33803938], "m01-l06": [41439027, 19694744], "m01-l07": [152111001, 78744440], "m01-l08": [32617775, 15926660], "m01-l09": [28341602, 13669772], "m01-l10": [45372437, 20354854], "m01-l12": [150008903, 64795441], "m02-l01": [12263579, 6914084], "m02-l02": [10595702, 5702955], "m03-l01": [20033179, 9172517], "m031-l01": [9312753, 5438806], "m031-l02": [35304736, 18553704], "m04-l02": [17746702, 9794165], "m04-l04": [11780432, 6140095], "m05-l01": [16800429, 9195114], "m05-l03": [21760084, 10442681], "m05-l04": [12610686, 7024828], "m05-l05": [28927838, 15001045], "m06-l02": [23342280, 13080028], "m06-l04": [11787590, 6594658], "m06-l05": [15801234, 8653702], "m06-l06": [30231557, 15542523], "m06-l09": [26053986, 14699707], "m06-l12": [24543402, 14584192], "m06-l13": [11130016, 6253594]};  // bytes: [720p, 480p] — for the offline download menu
window.COURSE_CONTENT = 'content-00513bb847f4.js';
