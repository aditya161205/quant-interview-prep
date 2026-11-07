import numpy as np
from scipy import stats

from data import normal_returns

TITLE = "Bayesian inference, decision theory and shrinkage"
SUMMARY = "Priors and posteriors, conjugate updating (hit rates, a strategy's Sharpe ratio), credible intervals, what a p-value implies about the null, Bayes and minimax estimators, and Stein's paradox: why shrinking estimates toward each other beats taking them at face value."
KIND = "core"

LESSON = r"""
A backtest with a Sharpe ratio of 2 over one year, a new trader who won 7 of their first 10 trades, 50 funds' alphas: in each case you have little data and a lot of prior knowledge (most strategies don't work; most traders aren't 70% winners). Bayesian inference is the formal way to combine the two, and decision theory explains why the result, **shrinkage**, beats taking estimates at face value (Wasserman, chapters 11 and 12).

## The Bayesian method

Treat the parameter as random. Start from a **prior** $f(\theta)$, observe data with likelihood $L(\theta)$, and update:

$$f(\theta \mid x) \propto L(\theta)\, f(\theta)$$

Summaries of the posterior: its **mean** (or median or mode) as a point estimate, and a **credible interval** $(a, b)$ with $P(a < \theta < b \mid x) = 0.95$. That last sentence is what people wrongly believe a confidence interval says. The posterior **mode** with a Gaussian prior is ridge regression and with a Laplace prior is the lasso: penalties are priors.

## Conjugate priors: updating by hand

**Beta–binomial (hit rates, default rates, fill rates).** Prior $p \sim \text{Beta}(a, b)$, then $k$ successes in $n$ trials:

$$p \mid \text{data} \sim \text{Beta}(a + k,\; b + n - k), \qquad E[p \mid \text{data}] = \frac{a + k}{a + b + n}$$

The prior behaves like $a + b$ earlier trials. A flat Beta(1, 1) prior and 7 wins in 10 give a posterior mean of 8/12 ≈ 0.67, with a 95% credible interval of about (0.39, 0.89): ten trades say very little.

**Normal–normal (a mean return, a Sharpe ratio, a signal's IC).** Prior $\theta \sim N(m_0, \tau^2)$, and an estimate $\hat\theta$ with standard error $s$. Precisions (inverse variances) add:

$$\frac{1}{\sigma_{\text{post}}^2} = \frac{1}{\tau^2} + \frac{1}{s^2}, \qquad \mu_{\text{post}} = w\,\hat\theta + (1 - w)\,m_0, \quad w = \frac{1/s^2}{1/s^2 + 1/\tau^2}$$

The posterior mean **shrinks** the estimate toward the prior, more so when the data are noisy. A backtested Sharpe ratio of 1.5 with se 0.5 (four years), under a prior N(0, 0.5²) for strategies like it, has posterior mean 0.75: half the estimate. **Black–Litterman** is this formula applied to a vector of expected returns, with equilibrium returns as the prior and the PM's views as data.

## Simulation and functions of parameters

To get the posterior of $g(\theta)$ (a probability of loss, a Kelly fraction, a VaR), draw $\theta$ from the posterior many times and compute $g$ of each draw. No delta method needed.

## Choosing priors

- **Flat priors** look objective but aren't invariant: flat on $\sigma$ is not flat on $\sigma^2$. Flat priors on unbounded ranges are **improper** (they don't integrate to 1); usually harmless, occasionally not.
- **Jeffreys' prior** $f(\theta) \propto \sqrt{I(\theta)}$ is invariant to reparametrisation; for a hit rate it's Beta(½, ½).
- **Empirical Bayes**: estimate the prior from the cross-section of similar things (all funds, all signals, all traders). This is the quant's usual answer to "where does the prior come from?"

With lots of data the prior washes out: the posterior is approximately $N\big(\hat\theta_{\text{MLE}}, 1/(nI)\big)$ (the **Bernstein–von Mises theorem**), so Bayesian and frequentist intervals agree. They differ when $n$ is small, which is exactly when decisions about new strategies and new traders are made.

## Bayesian testing: what a p-value means for the null

The posterior probability of $H_0$ needs a prior probability for it. A useful bound (Sellke, Bayarri and Berger, 2001): a p-value $p < 1/e$ can't make the Bayes factor in favour of $H_0$ smaller than $-e\,p\log p$. For $p = 0.05$ that's 0.41, so with even prior odds **$P(H_0 \mid \text{data}) \ge 0.29$**. A "significant" backtest is still quite likely to be noise, before counting how many you ran.

## Decision theory

Choosing an estimator is a decision. Fix a **loss** $L(\theta, \hat\theta)$, usually squared error; the **risk** $R(\theta, \hat\theta) = E_\theta\,L(\theta, \hat\theta)$ is the expected loss. Risk depends on the unknown $\theta$, and no estimator wins for every $\theta$, so you need a summary:

- **Bayes estimators** minimise risk averaged over a prior. Under squared loss that's the posterior mean; under absolute loss, the posterior median.
- **Minimax estimators** minimise the worst-case risk: the robust choice when you distrust any prior.
- An estimator is **inadmissible** if another one has risk that's never higher and sometimes lower. You should never use an inadmissible estimator.

## Stein's paradox

Estimate $k \ge 3$ means from independent observations $x_i \sim N(\theta_i, \sigma^2)$, scored by total squared error. The obvious estimator $\hat\theta_i = x_i$ (each one's own MLE) is **inadmissible**. The **James–Stein** estimator shrinks every estimate toward the grand mean $\bar x$,

$$\hat\theta_i^{JS} = \bar x + c\,(x_i - \bar x), \qquad c = \max\Big(0,\ 1 - \frac{(k - 3)\sigma^2}{\sum_j (x_j - \bar x)^2}\Big)$$

and has lower total risk for **every** $\theta$, even though the $\theta_i$ have nothing to do with each other. The shrinkage factor is estimated from the data: when the estimates are spread out much more than the noise $\sigma$ explains, $c$ is near 1 and little changes.

For quants this is the theory behind shrinking expected returns toward a common mean, shrinking fund alphas and analyst forecasts, and **Ledoit–Wolf** covariance shrinkage: the largest estimates are partly luck, so pulling them in improves out-of-sample results.

## Strengths and weaknesses

Bayesian methods use prior knowledge explicitly, give direct probability statements, and update naturally as data arrive. But the prior is a modelling choice that can be argued about, posteriors for complex models need simulation (MCMC), and a prior can't rescue a wrong likelihood.
"""

QUESTIONS = [
    {"type": "number", "prompt": "Starting from a flat Beta(1, 1) prior, a trader wins 7 of their first 10 trades. What is the posterior mean of their win rate?", "answer": 0.6667, "tol": 0.002,
     "display": "8/12 ≈ 0.667", "explanation": "Posterior Beta(1 + 7, 1 + 3) = Beta(8, 4), with mean 8/12."},
    {"type": "number", "prompt": "A backtest shows an annual Sharpe ratio of 1.5 with standard error 0.5. Your prior for such strategies is N(0, 0.5²). What is the posterior mean Sharpe ratio?", "answer": 0.75,
     "explanation": "Equal precisions (1/0.25 each), so w = 0.5 and the posterior mean is halfway between 1.5 and 0."},
    {"type": "number", "prompt": "In the same example, what is the posterior standard deviation?", "answer": 0.3536, "tol": 0.003,
     "display": "√(1/8) ≈ 0.354", "explanation": "Posterior precision = 4 + 4 = 8, so the sd is 1/√8 ≈ 0.354."},
    {"type": "number", "prompt": "A test gives p = 0.05. Using the bound BF ≥ −e·p·ln p and prior odds of 1, what is the lower bound on P(H₀ | data)?", "answer": 0.289, "tol": 0.01,
     "display": "0.407/1.407 ≈ 0.29", "explanation": "BF ≥ −e × 0.05 × ln 0.05 ≈ 0.407, so P(H₀ | data) = BF/(1 + BF) ≥ 0.29."},
    {"type": "number", "prompt": "You have 10 funds' estimated alphas with sampling variance σ² = 1 each, and Σ(xᵢ − x̄)² = 18. What fraction of each fund's deviation from the average does James–Stein keep?", "answer": 0.6111, "tol": 0.003,
     "display": "1 − 7/18 ≈ 0.611", "explanation": "c = 1 − (k − 3)σ²/S = 1 − 7/18. Every fund is pulled 39% of the way to the average."},
    {"type": "choice", "prompt": "Which statement is true of a 95% Bayesian credible interval, but not of a 95% confidence interval?",
     "choices": ["Given the data (and the prior), the parameter lies in it with probability 95%",
                 "It contains the true parameter in 95% of repeated samples", "It never depends on a prior", "It is always narrower"],
     "answer": 0, "explanation": "A confidence interval's 95% is a property of the procedure across repeated samples; a credible interval's 95% is a posterior probability for this data set."},
    {"type": "choice", "prompt": "Under absolute-error loss, which estimator is the Bayes estimator?",
     "choices": ["The posterior median", "The posterior mean", "The posterior mode", "The MLE"],
     "answer": 0, "explanation": "Squared loss → posterior mean; absolute loss → posterior median; 0–1 loss → posterior mode."},
    {"type": "open", "prompt": "Your colleague ranks 200 signals by backtested Sharpe ratio and allocates to the top 10 in proportion to their Sharpe ratios. What's wrong, and what would you do instead?",
     "explanation": "The top of the ranking is selected partly for luck (the winner's curse), so their measured Sharpe ratios overstate the truth, and sizing in proportion amplifies the luckiest. Shrink each estimate toward the cross-sectional mean, by James–Stein or empirical Bayes with the noise level implied by each track record's length, then size on the shrunk values; also account for the multiple testing (deflated Sharpe ratio) and validate out of sample."},
]


def _js_beats_raw(fn):
    rng = np.random.default_rng(7)
    raw = js = 0.0
    for _ in range(200):
        theta = rng.normal(0.02, 0.02, 40)       # 40 funds' true alphas
        x = theta + rng.normal(0, 0.04, 40)      # estimated with 4% noise each
        raw += np.sum((x - theta) ** 2)
        js += np.sum((np.asarray(fn(x, 0.04**2), dtype=float) - theta) ** 2)
    assert js < 0.6 * raw, f"James–Stein's total squared error ({js:.4f}) should be far below the raw estimates' ({raw:.4f}) in this simulation"


PROBLEMS = [
    {
        "id": "s4_beta_binomial",
        "title": "Does this trader have an edge?",
        "difficulty": "Easy",
        "libs": ["scipy.stats"],
        "fn": "win_rate_posterior",
        "description": r"""
A trader has `wins` and `losses`. With a Beta(`a`, `b`) prior on their win rate, return a dict describing the posterior Beta(a + wins, b + losses):

- `mean`: the posterior mean
- `low`, `high`: the equal-tailed credible interval at `level`, from `.interval(level)`
- `p_edge`: the posterior probability that the true win rate exceeds 50%

Use `stats.beta(a + wins, b + losses)`, which gives you `.mean()`, `.interval()` and `.sf()`.

### Learn
The third test uses a Beta(20, 20) prior: "traders are close to 50/50 until shown otherwise", worth 40 trades of evidence. The same 6 wins in 10 then barely move the estimate. That's how a desk should read a hot start, and it's the conjugate version of the shrinkage in the lesson.
""",
        "starter": '''from scipy import stats


def win_rate_posterior(wins: int, losses: int, a: float = 1.0, b: float = 1.0, level: float = 0.95) -> dict:
    # return {"mean": ..., "low": ..., "high": ..., "p_edge": ...}
    pass
''',
        "solution": '''from scipy import stats


def win_rate_posterior(wins: int, losses: int, a: float = 1.0, b: float = 1.0, level: float = 0.95) -> dict:
    post = stats.beta(a + wins, b + losses)
    low, high = post.interval(level)
    return {"mean": post.mean(), "low": low, "high": high, "p_edge": post.sf(0.5)}
''',
        "hints": ["`post.sf(0.5)` is P(p > 0.5)."],
        "cases": lambda: [
            {"name": "55 wins, 45 losses", "sample": True, "args": (55, 45)},
            {"name": "6 wins, 4 losses", "args": (6, 4)},
            {"name": "same record, sceptical prior", "args": (6, 4, 20.0, 20.0)},
            {"name": "Jeffreys prior, 90% interval", "args": (30, 10, 0.5, 0.5, 0.90)},
        ],
    },
    {
        "id": "s4_shrink_sharpe",
        "title": "How much should you believe a backtest?",
        "difficulty": "Medium",
        "libs": ["numpy", "scipy.stats"],
        "fn": "shrink_sharpe",
        "description": r"""
Combine a backtest with a prior on annual Sharpe ratios, $N(m_0, \tau^2)$. From daily returns `x` (`periods` per year), return a dict:

- `sharpe`: the annualised Sharpe ratio, $\sqrt{\text{periods}}\;\widehat{SR}_d$ with $\widehat{SR}_d$ = `x.mean() / x.std(ddof=1)`
- `se`: its standard error, $\sqrt{\text{periods}}\sqrt{(1 + \widehat{SR}_d^2/2)/n}$ (the delta method from the Estimation step)
- `post_mean`, `post_sd`: the normal–normal posterior, treating `sharpe` as the observation and `se` as its standard error
- `p_positive`: the posterior probability that the true Sharpe ratio is above 0, `stats.norm.sf(0, post_mean, post_sd)`

### Learn
A one-year backtest at Sharpe 2 shrinks to 0.4, because its standard error is about 1: the prior outweighs a year of data. Ten years at Sharpe 0.8 keeps about 70% of it (0.58), and the probability that the edge is real rises to 98%. Set the prior from evidence on strategies like yours: if you've tested hundreds of variants, $m_0 = 0$ with a small $\tau$ is honest.
""",
        "starter": '''import numpy as np
from scipy import stats


def shrink_sharpe(x, prior_mean: float = 0.0, prior_sd: float = 0.5, periods: int = 252) -> dict:
    # return {"sharpe": ..., "se": ..., "post_mean": ..., "post_sd": ..., "p_positive": ...}
    pass
''',
        "solution": '''import numpy as np
from scipy import stats


def shrink_sharpe(x, prior_mean: float = 0.0, prior_sd: float = 0.5, periods: int = 252) -> dict:
    x = np.asarray(x, dtype=float)
    sr_d = x.mean() / x.std(ddof=1)
    sharpe = sr_d * np.sqrt(periods)
    se = np.sqrt(periods) * np.sqrt((1 + sr_d**2 / 2) / len(x))
    precision = 1 / prior_sd**2 + 1 / se**2
    post_mean = (prior_mean / prior_sd**2 + sharpe / se**2) / precision
    post_sd = np.sqrt(1 / precision)
    return {"sharpe": sharpe, "se": se, "post_mean": post_mean, "post_sd": post_sd,
            "p_positive": stats.norm.sf(0, post_mean, post_sd)}
''',
        "hints": ["Precisions (1/variance) add; the posterior mean is the precision-weighted average of the prior mean and the estimate."],
        "cases": lambda: [
            {"name": "one-year backtest", "sample": True, "args": (normal_returns(252, mu=1.3e-3, seed=47),)},
            {"name": "ten-year track record", "args": (normal_returns(2520, mu=5e-4, seed=4),)},
            {"name": "optimistic prior", "args": (normal_returns(504, mu=8e-4, seed=3), 1.0, 0.3)},
        ],
    },
    {
        "id": "s4_james_stein",
        "title": "Stein's paradox: shrink the funds",
        "difficulty": "Medium",
        "libs": ["numpy"],
        "fn": "james_stein",
        "description": r"""
`means` are $k$ estimated alphas (one per fund), each measured with sampling variance `sigma2`. Return the positive-part James–Stein estimates as a numpy array:

$$\hat\theta_i = \bar x + c\,(x_i - \bar x), \qquad c = \max\Big(0,\ 1 - \frac{(k - 3)\,\sigma^2}{\sum_j (x_j - \bar x)^2}\Big)$$

### Learn
The last test simulates 200 universes of 40 funds whose true alphas differ only a little (sd 2%) but are measured with 4% noise, and checks that your estimates beat the raw ones on total squared error. The raw estimates are each fund's own MLE; James–Stein cuts their total error by roughly three quarters here, without using any information beyond the estimates themselves.

When the spread of the estimates is no bigger than the noise explains, $c$ hits 0 and every fund gets the average: the data can't tell them apart.
""",
        "starter": '''import numpy as np


def james_stein(means, sigma2: float) -> np.ndarray:
    # your code here
    pass
''',
        "solution": '''import numpy as np


def james_stein(means, sigma2: float) -> np.ndarray:
    x = np.asarray(means, dtype=float)
    xbar = x.mean()
    spread = np.sum((x - xbar) ** 2)
    c = max(0.0, 1 - (len(x) - 3) * sigma2 / spread)
    return xbar + c * (x - xbar)
''',
        "hints": ["The shrinkage is toward the grand mean, so work with the deviations x − x̄."],
        "cases": lambda: [
            {"name": "10 funds", "sample": True, "args": (np.array([0.06, -0.02, 0.01, 0.09, 0.03, -0.05, 0.04, 0.00, 0.12, 0.02]), 0.03**2)},
            {"name": "no real dispersion (c = 0)", "args": (np.array([0.010, 0.012, 0.008, 0.011, 0.009]), 0.02**2)},
            {"name": "beats the raw estimates", "check": _js_beats_raw},
        ],
    },
]
