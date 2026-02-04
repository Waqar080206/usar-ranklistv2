# USAR Ranklist

**A client-side academic ranking system for USAR students.**

Consumes structured student data from IPU University results and computes meaningful academic insights — without any backend or database.

---

## ⚠️ DRAFT 1 — Important Notice

> **This is DRAFT 1 of the USAR Ranklist project.**
> 
> It may contain mistakes, errors, or discrepancies in the data. This tool is provided **solely for convenience** and should **not** be considered an official source. Always verify your results from official IPU sources.

---

## Features

### Ranklist & Rankings
- Complete ranklist of all students
- Dynamic re-ranking based on applied filters
- Sort by any column (rank, name, marks, percentage)
- Pagination for large datasets

### Powerful Filtering
- Filter by **Programme** (B.Tech AI & ML, Robotics, IIoT)
- Filter by **Semester** (1–8)
- Filter by **Batch Year**
- **Search** by student name or roll number
- All filters work together in real-time

### Analytics Dashboard
- **Grade Distribution** — Visual breakdown of O, A+, A, B+, B, C, P, F grades
- **Percentage Distribution** — Students grouped by percentage brackets
- **Top 10 Performers** — Highlighting the highest achievers
- Statistics update dynamically with filters

### Subject Analysis
- Select any paper/subject for detailed breakdown
- View average, highest, lowest marks
- Pass rate calculation
- Grade distribution per subject
- Top performers per subject

### Student Details
- Click any student to view detailed profile
- Complete subject-wise breakdown
- Internal vs External marks comparison
- Individual grades per subject

---

## Design Philosophy

### Minimalist Monochrome

This project follows the **Minimalist Monochrome** design system — an editorial, typography-driven aesthetic inspired by high-end fashion magazines, architectural monographs, and luxury brand identities.

#### Core Principles

| Principle | Implementation |
|-----------|----------------|
| **Pure Black & White** | No accent colors. Black (#000000) and white (#FFFFFF) only. |
| **Serif Typography** | Playfair Display for headlines, Source Serif 4 for body text. |
| **Zero Border Radius** | Sharp, 90-degree corners everywhere. Architectural precision. |
| **Line-Based System** | Borders and rules instead of shadows or gradients. |
| **Instant Interactions** | 100ms transitions maximum. Binary state changes. |
| **Dramatic Negative Space** | Whitespace as an active design element. |

#### Typography Stack

```
Display/Headlines:  "Playfair Display", Georgia, serif
Body Text:          "Source Serif 4", Georgia, serif  
Mono/Data:          "JetBrains Mono", monospace
```

#### Visual Identity

The design should feel like:
- Opening a high-end fashion magazine
- Walking through a modern art gallery
- Reading an award-winning architectural monograph

It should **NOT** feel like:
- A generic website template
- A tech startup landing page
- Something that "needs a pop of color"

---

## Data Analysis

### How Rankings Work

1. **Data Loading** — Parsed JSON results are loaded client-side
2. **Initial Ranking** — Students sorted by percentage (highest first)
3. **Rank Assignment** — Sequential ranks assigned (1, 2, 3...)
4. **Filter Application** — When filters are applied:
   - Matching students are extracted
   - Re-sorted by percentage
   - New ranks assigned within the filtered set
5. **Real-time Updates** — All statistics recalculated on filter change

### Metrics Calculated

| Metric | Calculation |
|--------|-------------|
| **Rank** | Position after sorting by percentage (descending) |
| **Average %** | Sum of all percentages ÷ number of students |
| **Pass Rate** | Students with percentage ≥ 40% ÷ total students × 100 |
| **Grade Distribution** | Count of each grade across all subjects |
| **Percentage Brackets** | Students grouped into 90-100%, 80-89%, etc. |

### Subject-Level Analysis

For each subject/paper:
- **Average Score** — Mean of all student totals
- **Highest/Lowest** — Extremes in the dataset
- **Pass Rate** — Students with grade ≠ F
- **Grade Breakdown** — Distribution of O through F grades

---

## Project Structure

```
usar-ranklist/
├── index.html              # Main application
├── css/
│   └── style.css           # Minimalist Monochrome styles
├── js/
│   └── app.js              # Application logic
├── data/
│   ├── input/              # Raw PDF/input files
│   └── output/
│       └── parsed_results.json    # Parsed student data
└── README.md
```

---

## Data Format

The `parsed_results.json` should contain an array of student objects:

```json
[
  {
    "roll_no": "20119051623",
    "name": "STUDENT NAME",
    "sid": "190000145751",
    "institution": "UNIVERSITY SCHOOL OF AUTOMATION AND ROBOTI",
    "programme": "BACHELOR OF TECHNOLOGY (ARTIFICIAL INTELLIGENCE AND MACHINE LEARNING)",
    "semester": "05",
    "batch": "2023",
    "total_marks": 931,
    "max_marks": 1000,
    "percentage": 93.1,
    "credits_secured": 26,
    "subjects": [
      {
        "paper_id": "516301",
        "credits": 4,
        "internal": 37,
        "external": 59,
        "total": 96,
        "grade": "O"
      }
    ]
  }
]
```

---

## Getting Started

### Prerequisites
- A modern web browser (Chrome, Firefox, Edge, Safari)
- No server required — runs completely client-side

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/Waqar080206/usar-ranklist.git
   cd usar-ranklist
   ```

2. **Ensure data is present**
   - Place `parsed_results.json` in `data/output/`

3. **Open in browser**
   ```bash
   # Option 1: Direct file open
   open index.html
   
   # Option 2: Local server (recommended)
   python -m http.server 8000
   # or
   npx serve
   ```

4. **Visit** `http://localhost:8000`

---

## Technologies

| Technology | Purpose |
|------------|---------|
| HTML5 | Semantic markup |
| CSS3 | Custom properties, Flexbox, Grid |
| Vanilla JavaScript | ES6+, no frameworks |
| Google Fonts | Playfair Display, Source Serif 4, JetBrains Mono |

---

## Disclaimer & Credits

### Disclaimer

This project:

- ❌ Is **NOT** affiliated with Guru Gobind Singh Indraprastha University (IPU)
- ❌ Is **NOT** an official IPU platform
- ❌ May contain errors or discrepancies
- ✅ Uses publicly available result data published by the university
- ✅ Exists only to make result analysis easier for students
- ✅ Is provided "as is" without any warranties

**Always verify your results from official IPU sources.**

### Credits

#### Created By

**Waqar Akhtar**

- GitHub: [@Waqar080206](https://github.com/Waqar080206)
- Website: [waqar.tech](https://waqar.tech)

#### Inspired By

**Ankush Garg** — for the original [IPU Ranklist](https://ipuranklist.com) project

- GitHub: [@ankushgarg1998](https://github.com/ankushgarg1998)
- Website: [ipuranklist.com](https://ipuranklist.com)

Full credit goes to Ankush Garg for the original idea of converting IPU result PDFs into structured ranklists and making student results more accessible and analyzable.

---

## Contact

If there are any concerns regarding the data or the project, please contact:

- **Email**: Contact via [waqar.tech](https://waqar.tech)
- **GitHub Issues**: [Open an issue](https://github.com/Waqar080206/usar-ranklist/issues)

Issues will be addressed promptly.

---

## License

This project is open source and available under the [MIT License](LICENSE).

---

## Contributing

Contributions are welcome:

- Report bugs
- Suggest features  
- Submit pull requests

---

<div align="center">

**Made with precision for USAR Students**

*All data processing happens in your browser. No data is sent to any server.*

</div>
