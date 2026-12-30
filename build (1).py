"""Make the offline demo from scikit-learn's digits subset, with a reproducible test split."""
import json
from pathlib import Path
import numpy as np
from sklearn.datasets import load_digits
from sklearn.model_selection import train_test_split

ROOT = Path(__file__).resolve().parent
KS = (1, 3, 5, 7, 9)


def predict(train_x, train_y, image, k):
    """Return a majority vote. On a tie the closest tied label wins."""
    distances = np.sum((train_x - image) ** 2, axis=1)
    labels = train_y[np.argsort(distances, kind='stable')[:k]]
    counts = np.bincount(labels, minlength=10)
    return next(int(label) for label in labels if counts[label] == counts.max())


def main():
    images, labels = load_digits(return_X_y=True)
    x, test_x, y, test_y = train_test_split(
        images.astype('int32'), labels, test_size=0.20, random_state=42, stratify=labels
    )
    # Only reference pixels and labels, never test labels, enter predict().
    stats = {}
    for k in KS:
        guesses = [predict(x, y, image, k) for image in test_x]
        stats[k] = int(np.sum(guesses == test_y))
        print(f'k={k}   {stats[k]}/{len(test_y)}   {stats[k]/len(test_y):.1%}')
    # Pack each 8x8 image as 64 characters, A=0, B=1 ... Q=16.
    def pack(matrix, targets):
        return [[int(y), ''.join(chr(65 + int(v)) for v in row)] for row, y in zip(matrix, targets)]
    data = dict(train=pack(x,y), test=pack(test_x,test_y), correct=stats)
    template = (ROOT / 'interface.html.in').read_text(encoding='utf8')
    html = template.replace('/*__MODEL__*/', json.dumps(data,separators=(',',':')))
    (ROOT / 'InkLab.html').write_text(html, encoding='utf8')


if __name__ == '__main__':
    main()
