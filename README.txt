ROUND ROBIN SCHEDULING VISUALIZER

Files:
- index.html : page structure
- style.css  : visual design and responsive layout
- script.js  : Round Robin scheduling logic and interactions

How to run:
1. Keep all three files in the same folder.
2. Open index.html in Chrome, Edge or Firefox.
3. Select Activity 1 or Activity 2.
4. Edit arrival/burst values if needed.
5. Click Run simulation to view the Gantt chart and metrics.
6. Click Compare quantum to compare the selected quantum with the comparison quantum.

Activity 1 defaults:
P1 (0,5), P2 (1,3), P3 (2,4), P4 (3,2), quantum 2, no overhead.
Comparison quantum: 3.

Activity 2 defaults:
P1 (0,5), P2 (1,4), P3 (2,3), P4 (3,2), quantum 2, overhead 1 ms.
Comparison quantum: 4.

Note:
Chart.js CDN is included but the Gantt chart is drawn using HTML/CSS, so no chart library is needed for the core simulator. Internet is needed only for the optional font import; the app itself works offline with fallback fonts.
