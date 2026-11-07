import numpy as np
from scipy import stats

from data import ar1, fat_returns, normal_returns

TITLE = "The empirical CDF, plug-in estimates and the bootstrap"
SUMMARY = "Estimating a distribution without a model: the empirical CDF and its DKW confidence band, historical VaR and expected shortfall as plug-in estimates, bootstrap standard errors and intervals, the block bootstrap for dependent data, and the jackknife."
KIND = "core"

LESSON = r"""
Historical VaR, expected shortfall, a backtest's Sharpe ratio and its maximum drawdown are all computed straight from the data, with no distribution assumed. This step covers how precise such estimates are (Wasserman, chapters 7 and 8).

## The empirical CDF

The **empirical distribution function** puts mass $1/n$ on each observation:

$$\hat F_n(x) = \frac{1}{n}\,\#\{i : X_i \le x\}$$

At any fixed $x$ it's a sample proportion: unbiased, with $\text{Var}\,\hat F_n(x) = F(x)(1 - F(x))/n$. The **Glivenko–Cantelli theorem** says it converges to $F$ uniformly. The **DKW inequality** quantifies that:

$$P\Big(\sup_x |\hat F_n(x) - F(x)| > \varepsilon\Big) \le 2e^{-2n\varepsilon^2}, \qquad\text{so}\qquad \varepsilon_n = \sqrt{\frac{\log(2/\alpha)}{2n}}$$

gives a $1 - \alpha$ band that holds for **every $x$ at once**. With a year of daily data ($n = 250$, $\alpha = 0.05$), $\varepsilon \approx 0.086$: any probability you read off the ECDF is uncertain by about ±9 percentage points. For tail probabilities of 1% that's useless, which is the honest summary of how little one year says about tails.

## Statistical functionals and plug-in estimates

Most quantities of interest are **functionals** $T(F)$ of the distribution: the mean $\int x\,dF$, the variance, the $p$-quantile $F^{-1}(p)$, expected shortfall, the Sharpe ratio. The **plug-in estimator** is $T(\hat F_n)$:

- **historical VaR** at level $p$ is the plug-in estimate of $-F^{-1}(p)$: minus the empirical $p$-quantile;
- **historical expected shortfall** is minus the average of the returns at or below that quantile;
- the sample mean and the (divide-by-$n$) variance are plug-ins too.

The 1% VaR from 500 days rests on the worst **5** days. Its standard error involves the density at the quantile, which you don't know, so you bootstrap.

## The bootstrap

The idea (Efron, 1979): the sampling distribution of $T(\hat F_n)$ depends on the unknown $F$, so replace $F$ by $\hat F_n$ and simulate. Drawing from $\hat F_n$ means **resampling the data with replacement**:

1. draw $B$ samples $X^*_1, \dots, X^*_B$ of size $n$ with replacement;
2. compute $\hat\theta^*_b = T(X^*_b)$ for each;
3. the standard deviation of the $\hat\theta^*_b$ estimates $\text{se}(\hat\theta)$.

There are two approximations: $\hat F_n \approx F$ (statistical, shrinks only with $n$) and $B < \infty$ (simulation, shrinks with $B$; a few thousand is plenty).

**Bootstrap confidence intervals** at level $1 - \alpha$, with $\theta^*_q$ the $q$-quantile of the bootstrap values:

| Interval | Formula | Notes |
|---|---|---|
| Normal | $\hat\theta \pm z_{\alpha/2}\,\widehat{\text{se}}$ | assumes a symmetric, normal sampling distribution |
| Percentile | $(\theta^*_{\alpha/2},\ \theta^*_{1-\alpha/2})$ | simple; used in the Statistics step |
| Pivotal (basic) | $(2\hat\theta - \theta^*_{1-\alpha/2},\ 2\hat\theta - \theta^*_{\alpha/2})$ | reflects the bootstrap distribution about $\hat\theta$, correcting for bias and skew |

When they disagree a lot, the sampling distribution is skewed and none of them is very trustworthy (BCa intervals refine this).

## When the bootstrap fails

- **Extremes.** The sample maximum, or a 99.9% VaR from 250 days: the resamples can never exceed the worst day seen, so the bootstrap can't know what lies beyond it.
- **Dependent data.** Resampling single days destroys autocorrelation and volatility clustering. For a positively autocorrelated series (overlapping returns, smoothed or illiquid P&L) the i.i.d. bootstrap **understates** the standard error. The **block bootstrap** resamples blocks of consecutive observations (length around $n^{1/3}$ or longer), keeping the dependence inside each block. The stationary bootstrap draws random block lengths.
- **Heavy tails without a finite variance**: rare in daily returns, but the bootstrap of the mean then fails.

## The jackknife

Recompute the statistic leaving out one observation at a time, giving $\hat\theta_{(-i)}$ with mean $\bar\theta$. Then

$$\widehat{\text{bias}} = (n - 1)(\bar\theta - \hat\theta), \qquad \widehat{\text{se}}^2 = \frac{n-1}{n}\sum_i\big(\hat\theta_{(-i)} - \bar\theta\big)^2$$

It's deterministic and needs only $n$ recomputations, which makes it handy for bias-correcting ratio estimators. It fails for non-smooth statistics like the median and quantiles, where the bootstrap still works.
"""

QUESTIONS = [
    {"type": "number", "prompt": "With n = 250 daily returns, what is the half-width ε of the 95% DKW band for the CDF?", "answer": 0.0859, "tol": 0.01,
     "display": "√(ln(40)/500) ≈ 0.086",
     "explanation": "ε = √(log(2/α)/(2n)) = √(3.689/500) ≈ 0.086: about ±9 percentage points, uniformly over all x."},
    {"type": "number", "prompt": "How many observations do you need for the 95% DKW band to have half-width 0.01?", "answer": 18444, "tol": 0.01,
     "display": "ln(40)/(2 × 0.0001) ≈ 18,444",
     "explanation": "n = log(2/α)/(2ε²) ≈ 18,444, about 73 years of daily data, to pin down every probability to ±1 point."},
    {"type": "number", "prompt": "You compute a historical 1% VaR from 500 daily returns. How many observations lie in the tail it is based on?", "answer": 5,
     "explanation": "1% of 500 is 5. Expected shortfall at 1% averages just those 5 days."},
    {"type": "number", "prompt": "At a fixed x with F(x) = 0.05 and n = 400, what is the standard error of the ECDF value F̂ₙ(x)?", "answer": 0.0109, "tol": 0.01,
     "display": "√(0.05 × 0.95 / 400) ≈ 0.0109",
     "explanation": "F̂ₙ(x) is a sample proportion, so its variance is F(1 − F)/n. Pointwise it's tighter than the DKW band, which holds for all x at once."},
    {"type": "number", "prompt": "An estimate is θ̂ = 1.2, and its bootstrap values have 2.5% and 97.5% quantiles 0.6 and 1.5. What is the upper end of the 95% pivotal interval?", "answer": 1.8,
     "explanation": "Pivotal: (2θ̂ − θ*₀.₉₇₅, 2θ̂ − θ*₀.₀₂₅) = (0.9, 1.8). The bootstrap distribution has a long left tail, so the interval reaches further above θ̂."},
    {"type": "choice", "prompt": "Why does the i.i.d. bootstrap understate the standard error of a positively autocorrelated P&L series's mean?",
     "choices": ["Resampling single days breaks the autocorrelation, so the resamples look less persistent than the real data",
                 "The bootstrap always understates standard errors", "Autocorrelated data have no defined mean", "The resamples are too large"],
     "answer": 0, "explanation": "With positive autocorrelation, errors in consecutive days reinforce each other, so the mean is noisier than i.i.d. theory says. Block resampling keeps that structure."},
    {"type": "choice", "prompt": "Which statistic does the ordinary bootstrap handle worst?",
     "choices": ["The sample maximum (or a very extreme quantile)", "The sample mean", "The sample variance", "A correlation coefficient"],
     "answer": 0, "explanation": "Resamples can never exceed the largest observation, so the bootstrap distribution of the maximum is badly wrong. Extreme quantiles from short samples suffer the same way."},
]


PROBLEMS = [
    {
        "id": "s2_dkw_tail",
        "title": "How sure are you about a tail probability?",
        "difficulty": "Easy",
        "libs": ["numpy"],
        "fn": "tail_probability",
        "description": r"""
Estimate the probability of a daily loss of at least `loss` (e.g. 0.02 for 2%) from historical returns, with a DKW confidence band. Return a dict:

- `p`: the ECDF estimate of $P(R \le -\text{loss})$, the fraction of returns at or below `-loss`
- `eps`: $\sqrt{\log(2/\alpha)/(2n)}$
- `low`, `high`: `p - eps` and `p + eps`, clipped to $[0, 1]$

### Learn
The DKW band holds for every threshold simultaneously, so you can scan many loss levels and still keep the 95% guarantee; a pointwise binomial interval, $\hat p \pm 1.96\sqrt{\hat p(1-\hat p)/n}$, is narrower but holds at one threshold only.

The tests show how wide it is: a year of data can't tell a 1% tail from a 9% tail. Ten years narrows it to about ±3 points, still wide for risk work, which is why risk models add structure (a fitted tail, or a parametric model as in the previous step) to the raw data.
""",
        "starter": '''import numpy as np


def tail_probability(x, loss: float, alpha: float = 0.05) -> dict:
    # return {"p": ..., "eps": ..., "low": ..., "high": ...}
    pass
''',
        "solution": '''import numpy as np


def tail_probability(x, loss: float, alpha: float = 0.05) -> dict:
    x = np.asarray(x, dtype=float)
    p = np.mean(x <= -loss)
    eps = np.sqrt(np.log(2 / alpha) / (2 * len(x)))
    return {"p": p, "eps": eps, "low": max(0.0, p - eps), "high": min(1.0, p + eps)}
''',
        "hints": ["The mean of a boolean array is the fraction of True values."],
        "cases": lambda: [
            {"name": "one year, 2% loss", "sample": True, "args": (fat_returns(250, seed=1), 0.02)},
            {"name": "ten years, 3% loss", "args": (fat_returns(2520, seed=2), 0.03)},
            {"name": "90% band", "args": (normal_returns(1000, seed=3), 0.015, 0.10)},
        ],
    },
    {
        "id": "s2_es_intervals",
        "title": "Three bootstrap intervals for expected shortfall",
        "difficulty": "Medium",
        "libs": ["numpy", "scipy.stats"],
        "fn": "es_intervals",
        "description": r"""
Historical expected shortfall at tail level `tail` is the plug-in estimate $\text{ES} = -\text{mean}\{x_i : x_i \le q\}$, where $q$ = `np.quantile(x, tail)`. Bootstrap it and return a dict:

- `es`: the estimate from the data
- `se`: the bootstrap standard error (ddof 1)
- `normal`, `percentile`, `pivotal`: each a `(low, high)` tuple at confidence `level`, as in the lesson's table

Follow this recipe so results are reproducible: `rng = np.random.default_rng(seed)`, `idx = rng.integers(0, n, size=(n_boot, n))`, then compute the ES of `x[row]` for each row. Use $z$ = `stats.norm.ppf(0.5 + level / 2)` and the percentiles `np.percentile(values, [50 * (1 - level), 50 * (1 + level)])`.

### Learn
On a year of fat-tailed returns the 5% ES comes out around 2.4%, with a 95% interval from about 1.6% to 3.2%: a third either way. The three intervals roughly agree there. For the 1% ES from four years they drift apart: the bootstrap distribution is skewed (a resample's ES jumps with how many copies of the worst days it happens to draw), and the pivotal interval sits lower than the percentile one. Wide or disagreeing intervals mean "we don't know ES well"; longer history or a fitted tail model is the fix.
""",
        "starter": '''import numpy as np
from scipy import stats


def es_intervals(x, tail: float = 0.05, level: float = 0.95, n_boot: int = 2000, seed: int = 0) -> dict:
    # return {"es": ..., "se": ..., "normal": (lo, hi), "percentile": (lo, hi), "pivotal": (lo, hi)}
    pass
''',
        "solution": '''import numpy as np
from scipy import stats


def es_intervals(x, tail: float = 0.05, level: float = 0.95, n_boot: int = 2000, seed: int = 0) -> dict:
    x = np.asarray(x, dtype=float)

    def es(v):
        return -v[v <= np.quantile(v, tail)].mean()

    rng = np.random.default_rng(seed)
    idx = rng.integers(0, len(x), size=(n_boot, len(x)))
    boot = np.array([es(x[row]) for row in idx])
    est, se = es(x), boot.std(ddof=1)
    z = stats.norm.ppf(0.5 + level / 2)
    lo, hi = np.percentile(boot, [50 * (1 - level), 50 * (1 + level)])
    return {"es": est, "se": se, "normal": (est - z * se, est + z * se),
            "percentile": (lo, hi), "pivotal": (2 * est - hi, 2 * est - lo)}
''',
        "hints": ["Write a small `es(v)` helper and call it on the data and on every resample.",
                  "The pivotal interval uses the upper bootstrap quantile for its lower end."],
        "cases": lambda: [
            {"name": "one year, 5% ES", "sample": True, "args": (fat_returns(250, seed=1),)},
            {"name": "four years, 1% ES", "args": (fat_returns(1000, seed=2), 0.01, 0.95, 1000, 3)},
            {"name": "normal returns, 90% intervals", "args": (normal_returns(500, seed=4), 0.05, 0.90, 1000, 5)},
        ],
    },
    {
        "id": "s2_block_bootstrap",
        "title": "Block bootstrap for autocorrelated P&L",
        "difficulty": "Medium",
        "libs": ["numpy"],
        "fn": "block_bootstrap_se",
        "description": r"""
Return the moving-block bootstrap standard error of the **mean** of `x` (a float). Follow this recipe:

1. `n = len(x)`, `k = -(-n // block)` (blocks needed to cover n), `rng = np.random.default_rng(seed)`
2. `starts = rng.integers(0, n - block + 1, size=(n_boot, k))`: block start positions for every replicate
3. each replicate is the `k` blocks `x[s : s + block]` laid end to end, cut to length `n`. Build all the indices at once: `(starts[:, :, None] + np.arange(block)).reshape(n_boot, -1)[:, :n]`
4. return the standard deviation (ddof 1) of the replicate means

### Learn
With `block=1` this is the ordinary i.i.d. bootstrap. The tests use an AR(1) series with $\phi = 0.5$, standing in for smoothed or overlapping P&L. For an AR(1) the true standard error of the mean is $\sqrt{(1+\phi)/(1-\phi)} = \sqrt 3 \approx 1.73$ times the i.i.d. one, so the i.i.d. bootstrap claims about 1.7× more precision than the data have. Blocks of 20 recover most of that factor. Longer blocks capture more dependence but leave fewer distinct blocks to resample: the usual bias–variance trade-off.
""",
        "starter": '''import numpy as np


def block_bootstrap_se(x, block: int = 20, n_boot: int = 2000, seed: int = 0) -> float:
    # your code here
    pass
''',
        "solution": '''import numpy as np


def block_bootstrap_se(x, block: int = 20, n_boot: int = 2000, seed: int = 0) -> float:
    x = np.asarray(x, dtype=float)
    n = len(x)
    k = -(-n // block)
    rng = np.random.default_rng(seed)
    starts = rng.integers(0, n - block + 1, size=(n_boot, k))
    idx = (starts[:, :, None] + np.arange(block)).reshape(n_boot, -1)[:, :n]
    return float(x[idx].mean(axis=1).std(ddof=1))
''',
        "hints": ["`starts[:, :, None] + np.arange(block)` has shape (n_boot, k, block): every block's indices."],
        "cases": lambda: [
            {"name": "AR(1) phi = 0.5, blocks of 20", "sample": True, "args": (ar1(1000, phi=0.5, seed=1),)},
            {"name": "same series, blocks of 1 (i.i.d.)", "args": (ar1(1000, phi=0.5, seed=1), 1)},
            {"name": "i.i.d. returns, blocks of 10", "args": (normal_returns(750, seed=2), 10, 1000, 3)},
        ],
    },
]
