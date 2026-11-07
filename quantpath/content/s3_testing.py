import numpy as np
from scipy import stats

from data import fat_returns, garch_returns, normal_returns

TITLE = "Hypothesis testing: Wald, likelihood ratio and goodness of fit"
SUMMARY = "The tests a quant actually runs: Wald tests from standard errors, what p-values are and aren't, χ² and Pearson's test, likelihood ratio tests (VaR backtests), Holm's correction, and normality tests for returns."
KIND = "core"

LESSON = r"""
The Statistics step set up the framework: a null $H_0$, a test of size $\alpha$, power, p-values, multiple testing. This step adds the tests themselves and where they show up in quant work (Wasserman, chapter 10).

## Why likelihood ratios

For a simple null against a simple alternative, the **Neyman–Pearson lemma** says the most powerful test of size $\alpha$ rejects when the likelihood ratio $L(\theta_1)/L(\theta_0)$ is large. Most practical tests are approximations to that idea.

## The Wald test

If $\hat\theta$ is asymptotically normal with standard error $\widehat{\text{se}}$ (from the Estimation step), test $H_0: \theta = \theta_0$ with

$$W = \frac{\hat\theta - \theta_0}{\widehat{\text{se}}} \approx N(0, 1) \text{ under } H_0, \qquad \text{reject if } |W| > z_{\alpha/2}$$

Equivalently, reject when $\theta_0$ lies outside the $1-\alpha$ confidence interval. Examples: a regression alpha's t-statistic, a hit rate against 50%, and **comparing two strategies**: for independent estimates, $W = (\hat\theta_1 - \hat\theta_2)/\sqrt{\text{se}_1^2 + \text{se}_2^2}$. (For strategies run on the same days, use the standard error of the difference of their returns instead: the correlation matters.)

## p-values, carefully

- Under $H_0$ a p-value is **uniform** on $[0, 1]$: test 100 useless signals and expect about 5 below 0.05 and 1 below 0.01.
- It is $P(\text{data this extreme} \mid H_0)$, not $P(H_0 \mid \text{data})$. Turning one into the other needs a prior (next step).
- **Statistical is not economic significance.** With enough data a 0.1 bp/day effect is "significant" and useless after costs. Report the effect size with its interval, not just the p-value.

## The χ² distribution and Pearson's test

$\chi^2_k$ is the distribution of a sum of $k$ squared independent standard normals: mean $k$, variance $2k$. Its 95% points are worth knowing: **3.84** for $k = 1$ (that's $1.96^2$), **5.99** for $k = 2$.

**Pearson's χ² test** checks counts against expected counts across $k$ categories:

$$T = \sum_{j=1}^{k} \frac{(O_j - E_j)^2}{E_j} \approx \chi^2_{k-1}$$

Uses: day-of-week effects in up/down counts, whether a forecaster's "70%" events happen 70% of the time (binned calibration), whether VaR exceptions are spread evenly across months.

## Likelihood ratio tests

For a restricted (null) model nested in a bigger one,

$$\lambda = 2\big(\ell(\hat\theta) - \ell(\hat\theta_0)\big) \approx \chi^2_r$$

where $r$ is the number of parameters the null fixes. Examples: constant volatility against GARCH, white noise against AR(1). (When the null puts a parameter on the boundary of its range, as with ν = ∞ for a Student-t or α = 0 in GARCH, the χ² approximation is conservative.)

**VaR backtesting** is the classic risk-team use, and the Basel traffic-light rules are built on it:

- **Kupiec's proportion-of-failures test**: with $x$ exceptions in $n$ days for a VaR with exception probability $p$, $\lambda = 2\big(\ell(\hat p) - \ell(p)\big)$ with $\hat p = x/n$ and $\ell(q) = (n-x)\log(1-q) + x\log q$, against $\chi^2_1$. Too many exceptions fails; so do too few (a needlessly conservative model).
- **Christoffersen's independence test**: are exceptions clustered? Compare the probability of an exception after an exception, $\pi_{11}$, with the probability after a quiet day, $\pi_{01}$. A constant-volatility VaR applied to GARCH-like returns passes on the count and fails here: its exceptions arrive in bunches, exactly when losses hurt most.

## Multiple testing, continued

The Statistics step covered Bonferroni and Benjamini–Hochberg. **Holm's step-down** method is strictly better than Bonferroni and still controls the family-wise error rate: sort the p-values and compare $p_{(i)}$ with $\alpha/(m - i + 1)$, rejecting until the first failure. In factor research, Harvey, Liu and Zhu (2016) argue that after decades of data mining a new factor needs $t > 3$, not 2.

## Goodness of fit: are returns normal?

- **Kolmogorov–Smirnov**: $D = \sup_x |\hat F_n(x) - F_0(x)|$ for a fully specified $F_0$; at 5%, reject if $\sqrt n D > 1.36$. If you estimated $F_0$'s mean and variance from the same data, the critical values are smaller (the Lilliefors correction).
- **Jarque–Bera**: $JB = \frac{n}{6}\big(S^2 + \frac{(K - 3)^2}{4}\big) \approx \chi^2_2$, from the sample skewness $S$ and kurtosis $K$. Daily equity returns fail it with p-values that underflow to zero.
- **QQ plots** show *where* a distribution departs: fat tails bend both ends away from the line.

Small samples of roughly normal data call for the exact **t-test** of the Statistics step; with years of daily data the Wald and t tests agree.
"""

QUESTIONS = [
    {"type": "number", "prompt": "What is the 95% critical value of a χ² distribution with 1 degree of freedom?", "answer": 3.84, "tol": 0.003,
     "explanation": "χ²₁ is the square of a standard normal, so its 95% point is 1.96² ≈ 3.84."},
    {"type": "number", "prompt": "Two independent strategies have estimated Sharpe ratios 1.2 (se 0.4) and 0.6 (se 0.3). What is the Wald statistic for 'their Sharpe ratios are equal'?", "answer": 1.2,
     "explanation": "W = (1.2 − 0.6)/√(0.4² + 0.3²) = 0.6/0.5 = 1.2: no evidence that the first is better."},
    {"type": "number", "prompt": "You test 100 signals that are all pure noise. How many p-values below 0.01 do you expect?", "answer": 1,
     "explanation": "Under the null, p-values are uniform on [0, 1], so P(p < 0.01) = 0.01 for each."},
    {"type": "number", "prompt": "Up days are counted across 5 weekday buckets with 20 expected in each. The observed counts are 30, 20, 20, 15, 15. What is Pearson's χ² statistic?", "answer": 7.5,
     "explanation": "(100 + 0 + 0 + 25 + 25)/20 = 7.5. With 4 degrees of freedom the 5% critical value is 9.49, so this isn't significant."},
    {"type": "number", "prompt": "A 99% VaR model has 8 exceptions in 250 days. Kupiec's likelihood-ratio statistic is about 7.73. Using the χ²₁ 5% critical value, is the model rejected? Enter 1 for yes, 0 for no.", "answer": 1,
     "explanation": "7.73 > 3.84, so it's rejected (p ≈ 0.005). With 2.5 exceptions expected, 8 is too many."},
    {"type": "number", "prompt": "1,000 daily returns have skewness −0.5 and kurtosis 6. What is the Jarque–Bera statistic?", "answer": 416.67, "tol": 0.002,
     "display": "(1000/6)(0.25 + 9/4) ≈ 416.7",
     "explanation": "JB = n/6 × (S² + (K − 3)²/4) = 166.7 × 2.5 ≈ 417, against a χ²₂ 5% point of 5.99: decisively non-normal."},
    {"type": "choice", "prompt": "You compare a GARCH(1,1) model with a constant-variance model by a likelihood ratio test. How many degrees of freedom does the χ² reference have?",
     "choices": ["2: the null fixes α and β at zero", "1", "3: GARCH has three parameters", "The number of observations"],
     "answer": 0, "explanation": "r is the number of restrictions. With α = β = 0 on the boundary the χ² approximation is conservative, but r = 2 is the standard answer."},
    {"type": "choice", "prompt": "Why can a VaR model pass Kupiec's test and still be a bad model?",
     "choices": ["Its exceptions can have the right frequency but arrive in clusters, which the independence test catches",
                 "Kupiec's test has no power", "VaR models can't be tested", "Passing means the model is correct"],
     "answer": 0, "explanation": "Kupiec checks only the count. A constant-volatility VaR gets the count about right over a long sample but bunches its exceptions in volatile periods."},
]


def _calm_then_volatile():
    return np.concatenate([normal_returns(500, sigma=0.01, seed=1), normal_returns(1000, sigma=0.015, seed=11)])


def _exceptions(r, p, fit=500):
    """Exceptions of a constant-volatility normal VaR fitted on the first `fit` days and applied to the rest."""
    r = np.asarray(r, dtype=float)
    var = -stats.norm.ppf(p) * r[:fit].std()
    return r[fit:] < -var


PROBLEMS = [
    {
        "id": "s3_jarque_bera",
        "title": "Are these returns normal? Jarque–Bera",
        "difficulty": "Easy",
        "libs": ["numpy", "scipy.stats"],
        "fn": "jarque_bera",
        "description": r"""
Return a dict with the Jarque–Bera statistic and its p-value:

- `jb`: $\frac{n}{6}\big(S^2 + \frac{\kappa^2}{4}\big)$, with skewness $S$ = `stats.skew(x)` and excess kurtosis $\kappa$ = `stats.kurtosis(x)`
- `p_value`: the upper tail of $\chi^2_2$, `stats.chi2.sf(jb, 2)`

### Learn
Check yourself against `scipy.stats.jarque_bera(x)`. The normal sample passes and the t(4) returns fail by a mile. The GARCH returns fail too, although every one of their shocks is normal: their fat tails come purely from volatility changing over time. That's why a normal model with the *right* volatility (a GARCH forecast) does much better than one with a constant volatility.
""",
        "starter": '''import numpy as np
from scipy import stats


def jarque_bera(x) -> dict:
    # return {"jb": ..., "p_value": ...}
    pass
''',
        "solution": '''import numpy as np
from scipy import stats


def jarque_bera(x) -> dict:
    x = np.asarray(x, dtype=float)
    jb = len(x) / 6 * (stats.skew(x) ** 2 + stats.kurtosis(x) ** 2 / 4)
    return {"jb": jb, "p_value": stats.chi2.sf(jb, 2)}
''',
        "hints": ["`stats.kurtosis` already subtracts 3."],
        "cases": lambda: [
            {"name": "fat-tailed returns", "sample": True, "args": (fat_returns(1000, seed=1),)},
            {"name": "normal returns", "args": (normal_returns(1000, seed=2),)},
            {"name": "GARCH returns", "args": (garch_returns(1500, seed=3),)},
        ],
    },
    {
        "id": "s3_kupiec",
        "title": "VaR backtest: Kupiec's proportion of failures",
        "difficulty": "Medium",
        "libs": ["numpy", "scipy.stats", "scipy.special"],
        "fn": "kupiec",
        "description": r"""
`exceptions` is a boolean array: True on days the loss exceeded the VaR. `p` is the VaR's exception probability (0.01 for a 99% VaR). Return a dict:

- `n_exceptions`: the count $x$
- `lr`: $2\big(\ell(\hat p) - \ell(p)\big)$ with $\hat p = x/n$ and $\ell(q) = (n - x)\log(1 - q) + x\log q$
- `p_value`: `stats.chi2.sf(lr, 1)`

Use `scipy.special.xlogy(a, b)`, which computes $a\log b$ and returns 0 when $a = 0$, so zero exceptions (or all exceptions) work without special cases.

### Learn
The tests fit a constant-volatility normal VaR on 500 days and apply it to the days that follow. Fitted in a calm year and applied in a volatile one, the 99% VaR breaches about 8% of the time instead of 1%, and the test rejects overwhelmingly. On steady normal returns it passes. The third test shows the other failure: **zero** exceptions in 250 days also rejects a 99% VaR at 5% ($\lambda = -2 \times 250\log 0.99 \approx 5.0$). A model that never breaches is holding too much capital.
""",
        "starter": '''import numpy as np
from scipy import stats
from scipy.special import xlogy


def kupiec(exceptions, p: float = 0.01) -> dict:
    # return {"n_exceptions": ..., "lr": ..., "p_value": ...}
    pass
''',
        "solution": '''import numpy as np
from scipy import stats
from scipy.special import xlogy


def kupiec(exceptions, p: float = 0.01) -> dict:
    e = np.asarray(exceptions, dtype=bool)
    n, x = len(e), int(e.sum())
    ph = x / n
    ll0 = xlogy(n - x, 1 - p) + xlogy(x, p)
    ll1 = xlogy(n - x, 1 - ph) + xlogy(x, ph)
    lr = 2 * (ll1 - ll0)
    return {"n_exceptions": x, "lr": lr, "p_value": stats.chi2.sf(lr, 1)}
''',
        "hints": ["The unrestricted log-likelihood plugs in the observed rate x/n; the restricted one plugs in p."],
        "cases": lambda: [
            {"name": "99% VaR fitted in a calm year, used in a volatile one", "sample": True, "args": (_exceptions(_calm_then_volatile(), 0.01), 0.01)},
            {"name": "99% VaR on normal returns", "args": (_exceptions(normal_returns(1500, seed=2), 0.01), 0.01)},
            {"name": "no exceptions in a year", "args": (np.zeros(250, dtype=bool), 0.01)},
            {"name": "95% VaR", "args": (_exceptions(fat_returns(1500, seed=3), 0.05), 0.05)},
        ],
    },
    {
        "id": "s3_christoffersen",
        "title": "VaR backtest: are the exceptions clustered?",
        "difficulty": "Medium",
        "libs": ["numpy", "scipy.stats", "scipy.special"],
        "fn": "christoffersen",
        "description": r"""
Christoffersen's independence test. From the boolean exception series, count the day-to-day transitions $n_{ij}$ = the number of days in state $i$ followed by a day in state $j$ (0 = no exception, 1 = exception). Then:

- $\pi_{01} = n_{01}/(n_{00} + n_{01})$, $\pi_{11} = n_{11}/(n_{10} + n_{11})$ (use 0 when a denominator is 0), and $\pi = (n_{01} + n_{11})/(n_{00} + n_{01} + n_{10} + n_{11})$
- $\ell_0 = (n_{00} + n_{10})\log(1 - \pi) + (n_{01} + n_{11})\log\pi$
- $\ell_1 = n_{00}\log(1 - \pi_{01}) + n_{01}\log\pi_{01} + n_{10}\log(1 - \pi_{11}) + n_{11}\log\pi_{11}$

Return `{"p01": ..., "p11": ..., "lr": 2 * (l1 - l0), "p_value": stats.chi2.sf(lr, 1)}`. Use `xlogy` again for every $n\log\pi$ term.

### Learn
The null model says an exception is equally likely whatever happened yesterday. In the first test a constant-volatility 95% VaR is applied to GARCH returns: an exception follows an exception 21% of the time against 12% after a quiet day, and the test rejects. On i.i.d. exceptions it doesn't. The third test is the catch: at 99% there are so few exceptions that the test has almost no power, and a clustered model can pass. Adding Kupiec's statistic gives the **conditional coverage** test, $\lambda_{cc} = \lambda_{pof} + \lambda_{ind} \approx \chi^2_2$.
""",
        "starter": '''import numpy as np
from scipy import stats
from scipy.special import xlogy


def christoffersen(exceptions) -> dict:
    # return {"p01": ..., "p11": ..., "lr": ..., "p_value": ...}
    pass
''',
        "solution": '''import numpy as np
from scipy import stats
from scipy.special import xlogy


def christoffersen(exceptions) -> dict:
    e = np.asarray(exceptions, dtype=int)
    prev, cur = e[:-1], e[1:]
    n00 = np.sum((prev == 0) & (cur == 0))
    n01 = np.sum((prev == 0) & (cur == 1))
    n10 = np.sum((prev == 1) & (cur == 0))
    n11 = np.sum((prev == 1) & (cur == 1))
    p01 = n01 / (n00 + n01) if n00 + n01 else 0.0
    p11 = n11 / (n10 + n11) if n10 + n11 else 0.0
    p = (n01 + n11) / (n00 + n01 + n10 + n11)
    l0 = xlogy(n00 + n10, 1 - p) + xlogy(n01 + n11, p)
    l1 = xlogy(n00, 1 - p01) + xlogy(n01, p01) + xlogy(n10, 1 - p11) + xlogy(n11, p11)
    lr = 2 * (l1 - l0)
    return {"p01": p01, "p11": p11, "lr": lr, "p_value": stats.chi2.sf(lr, 1)}
''',
        "hints": ["Compare `e[:-1]` (yesterday) with `e[1:]` (today) to count transitions."],
        "cases": lambda: [
            {"name": "constant-vol VaR on GARCH returns", "sample": True, "args": (_exceptions(garch_returns(3000, alpha=0.12, beta=0.86, seed=1), 0.05),)},
            {"name": "i.i.d. exceptions", "args": (np.random.default_rng(9).random(1000) < 0.05,)},
            {"name": "constant-vol 99% VaR on GARCH returns", "args": (_exceptions(garch_returns(3000, seed=3), 0.01),)},
        ],
    },
]
