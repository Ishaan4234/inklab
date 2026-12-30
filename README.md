# InkLab

An offline machine-learning experiment for the ELC activity on design and development tools. The question is simple. Can adding more votes make a prediction worse?

## Run it

Extract the ZIP on Windows and double-click **InkLab.html**. A current version of Edge or Chrome can open it directly. You can also use the standalone HTML file by itself. No server, sign-in, camera, Python installation or internet connection is required for the demo. The attribution links open external pages only when clicked.

## One-minute demonstration

1. Draw a large 2 on the pad. Your first stroke replaces the example. Point out the small 8 × 8 grid. It represents the 64 ink values the program compares.
2. Click **Load tricky 6**. The source is test digit 37. The three closest labels are 6, 8 and 6. The 6 wins by two votes to one.
3. Select **5**. The two additional examples are both eights. The prediction changes to 8 even though the input stayed the same.
4. Select **9**. Each of 6, 8 and 1 has three votes. The closest of the tied labels is 6, so the program picks 6.
5. Try another test digit or clear the pad and invite someone to draw one. Undo removes the last stroke.

## How to explain it

- **Where is the learning?** K-nearest neighbours stores labelled examples. At prediction time it finds similar examples and counts their labels. There are no neural network weights.
- **What is a feature?** Each cell gives one value between 0 and 16, representing how much ink it contains.
- **What is distance?** For each of the 64 cells, subtract the two values, square the result and add the squares. The smallest total comes first. A square root would keep the same order.
- **Why hold out examples?** Looking up a training digit would let the model match it to itself. The test set provides separate images.
- **What can go wrong?** A mouse stroke can have a different shape from a scanned pen stroke. The classifier always chooses a digit for an accepted drawing, including an arbitrary scribble. Five votes out of five can still be wrong.
- **What did the test show?** With k = 5 the program classified 354 of 360 stored test images correctly. At k = 1 or 3, it classified 355 correctly. These scores do not measure performance on anyone's live handwriting.
- **How could you improve it?** Try ten new handwritten digits from each of several volunteers and record mistakes. Decide how to adjust preprocessing using a separate validation set before testing again on new writers.

## Source files

| File | Purpose |
| --- | --- |
| InkLab.html | Complete ready-to-run program with labelled examples embedded |
| interface.html.in | Editable HTML, CSS and JavaScript source, without the data block |
| build.py | Load the digits, split them, calculate scores and embed the data |
| requirements.txt | Optional Python dependencies for rebuilding |
| check.cjs | Check the shipped JavaScript classifier against every test image |

## Optional rebuild on Windows

Open a terminal inside the extracted InkLab folder. Use Python 3.12 for the pinned dependencies. Installation of packages may require internet access. Edit the template before rebuilding. The build overwrites InkLab.html.

```powershell
py -3.12 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe build.py
```

The split uses a fixed seed of 42 and stratification by class. The test images are stored separately and do not vote. The example drawing is a synthetic stroke path. The difficult example is an actual held-out digit.

Run `node check.cjs` with Node.js 18 or later to check all five k values. For the optional drawing and control checks, install `npm install --no-save @napi-rs/canvas@0.1.100` first. Those checks use simulated elements and a canvas implementation. They do not check screen layout. No development tools are necessary to use the finished demo.

## Attribution

E. Alpaydin and C. Kaynak (1998). [Optical Recognition of Handwritten Digits](https://doi.org/10.24432/C50P49). UCI Machine Learning Repository. [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). This program uses the 1,797-image subset bundled with scikit-learn, splits it into reference and test images, and encodes the grey levels as characters A to Q. No personal handwriting is stored or uploaded by the program.

ChatGPT assisted with the design, code, test cases and report draft. Review the project, test your own digits and follow your institute's disclosure requirements.
