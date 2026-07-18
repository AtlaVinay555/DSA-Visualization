# DSA-Visualization

A collection of interactive web-based visualizations for data structures, algorithms, and complex coding patterns. I'm building these to make understanding and debugging abstract concepts a bit more intuitive.

## Projects

| **Project** | **Description** | **Stack** |
|---|---|---|
| [Spiral Matrix](./spiral-matrix/) | Interactive visualizer for calculating the distance from a matrix cell to the nearest edge. | React, Tailwind, Canvas |

> *Note: More visualizers for algorithms like Binary Search, Sorting, etc., will be added to this table soon.*

## Tech Stack

The visualizations in this monorepo are generally built using:

* **Framework:** React (via Vite)
* **Styling:** Tailwind CSS
* **Rendering:** Vanilla JavaScript & HTML Canvas

## Running Locally

Because this is a monorepo, each visualization is its own self-contained Vite project. To run one on your machine:

1. Clone the repository:
   ```bash
   git clone https://github.com/AtlaVinay555/DSA-Visualization.git
   ```

2. Navigate into the specific project folder you want to run:
   ```bash
   cd DSA-Visualization/spiral-matrix
   ```

3. Install dependencies and start the development server:
   ```bash
   npm install
   npm run dev
   ```
