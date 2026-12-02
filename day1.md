# Performance Testing Fundamentals

**Module 01 | QA Training Series**

## Contents

1. What is performance testing?
2. Why is performance testing required?
3. Objectives of performance testing
4. Functional vs. non-functional testing
5. Performance testing vs. performance engineering
6. Performance testing lifecycle
7. Role of QA in performance testing
8. Basic performance terminology
9. Quick revision checklist

---

## 1. What is performance testing?

Performance testing is a type of non-functional testing that checks **how a system behaves under a given workload**, not just whether its features work. It measures speed, stability, scalability and resource usage so that the team knows whether the application can meet its performance targets before real users find out the hard way.

A simple way to think about it: functional testing asks "does the Pay button work?", performance testing asks "does the Pay button still work in under 2 seconds when 5,000 people press it at the same time?"

**What performance testing looks at:**

- **Speed:** how quickly the system responds to a request.
- **Scalability:** whether the system can handle more users or data by adding resources.
- **Stability:** whether the system stays reliable over a long period or after a spike.
- **Resource usage:** how much CPU, memory, disk and network the system consumes while doing its job.

**What it is not:** it is not a one-time activity done the night before release, and it is not only about "how many users can the site take". It is a structured, repeatable measurement of system behaviour against agreed targets.

### Main types of performance tests

| Test type | Question it answers | Typical load pattern |
|---|---|---|
| Load test | Does the system meet targets at expected peak load? | Ramp up to the expected number of users and hold |
| Stress test | Where does the system break and how does it fail? | Increase load beyond capacity until failure |
| Spike test | Can the system survive a sudden jump in traffic? | Sharp jump, then drop back |
| Endurance (soak) test | Does the system stay healthy over hours or days? | Moderate steady load for a long time |
| Scalability test | Does performance grow as resources are added? | Step the load up while changing resources |
| Volume test | Does it cope with large amounts of data? | Normal load with a very large database or file size |

---

## 2. Why is performance testing required?

Many applications pass every functional test and still fail in production because nobody checked how they behave when they are busy. Performance testing exists to find those problems early, when they are cheap to fix.

**Business reasons**

- **Revenue protection:** slow checkout pages and outages directly lose sales. Even small delays in page load time can reduce conversions.
- **User experience and retention:** users abandon slow apps and rarely come back.
- **Brand reputation:** a public failure during a launch, sale or exam result day is remembered.
- **Contractual obligations:** many contracts include SLAs (for example 99.9% uptime or response time limits) that carry penalties if missed.

**Technical reasons**

- To find **bottlenecks** (slow queries, thread pool exhaustion, memory leaks, poorly sized connection pools) before release.
- To validate **capacity planning**: how much infrastructure is actually needed for the expected traffic.
- To confirm that **architecture and configuration choices** (caching, load balancing, autoscaling) work as designed.
- To catch **performance regressions** introduced by new code, libraries or infrastructure changes.
- To reduce **cloud cost** by right-sizing resources instead of over-provisioning "just in case".

**Cost of finding it late:** a defect found in production costs far more than one found in test, because it involves incident response, hotfixes, customer impact and sometimes rollbacks.

---

## 3. Objectives of performance testing

Every performance test should be tied to a clear, measurable objective. "Check if the app is fast" is not an objective. "Verify that 95% of login requests complete in under 1.5 seconds with 2,000 concurrent users" is.

**Core objectives**

1. **Validate against requirements:** confirm response time, throughput and error rate targets (NFRs / SLAs) are met.
2. **Establish a baseline:** record current performance so future changes can be compared against it.
3. **Identify bottlenecks:** find which layer (application, database, network, infrastructure) limits performance.
4. **Determine capacity and breaking point:** find the maximum load the system can handle and how it behaves beyond that.
5. **Verify scalability:** check that adding resources actually improves performance.
6. **Check stability and reliability:** confirm there are no memory leaks, resource exhaustion or degradation over time.
7. **Validate recovery:** after overload or failure, confirm the system recovers gracefully and returns to normal.
8. **Support decisions:** give stakeholders data for go/no-go, infrastructure sizing and release risk.

**Example of a well-written objective**

> The order service must handle 500 requests per second at peak, with an average response time under 800 ms, a 95th percentile under 1.5 s, an error rate below 1%, and CPU utilisation under 70% on each application node.

---

## 4. Functional vs. non-functional testing

| Aspect | Functional testing | Non-functional testing |
|---|---|---|
| Main question | Does the system do the right thing? | How well does the system do it? |
| Focus | Features, business rules, user flows | Performance, security, usability, reliability and similar qualities |
| Based on | Functional requirements, user stories | Non-functional requirements (NFRs), SLAs |
| Typical result | Pass or fail for each test case | Measurements compared with a target |
| Examples | Login, search, payment, form validation | Load test, security scan, accessibility check, failover test |
| Typical tools | Selenium, Playwright, Cypress, Postman | JMeter, k6, Gatling, Locust, OWASP ZAP |
| Test data | Small, targeted data sets | Large, realistic volumes of data |
| Environment | Can often run on a small test setup | Needs a production-like environment to be meaningful |

**Where performance testing fits:** it is one branch of non-functional testing, alongside security, usability, compatibility, reliability, maintainability and accessibility testing.

**Important point:** the two are connected. A functionally correct feature that takes 30 seconds to respond is, for the user, broken. And a performance test is meaningless if the flow it simulates does not work functionally, so scripts should only be built on flows that already pass functional checks.

---

## 5. Performance testing vs. performance engineering

These terms are often mixed up. The short version: **testing finds and measures problems, engineering prevents and fixes them across the whole lifecycle.**

| Aspect | Performance testing | Performance engineering |
|---|---|---|
| Nature | An activity (a phase of testing) | A discipline and mindset across the lifecycle |
| Main goal | Measure and validate performance against targets | Design, build and tune the system to perform well from the start |
| When it happens | Usually after the build is ready | From requirements and design through production monitoring |
| Approach | Reactive: test, find issues, report | Proactive: model, design, test early, tune, monitor |
| Who is involved | Mostly QA / performance testers | Developers, architects, DevOps/SRE, QA, DBAs together |
| Output | Test reports, metrics, bottleneck findings | Better architecture, tuned code and infrastructure, capacity plans, monitoring |
| Scope | Application under test | Application, infrastructure, data, process and culture |

**What performance engineering adds**

- Setting performance requirements during design, not after the build.
- Performance-aware code reviews and architecture decisions.
- Early and continuous testing in CI/CD (shift-left).
- Profiling and tuning of code, queries and infrastructure.
- Production monitoring and observability (for example Prometheus, Grafana, Loki) that feeds back into testing (shift-right).

Performance testing is therefore a core part of performance engineering, but it is not the whole of it.

---

## 6. Performance testing lifecycle

A repeatable process keeps tests meaningful and results comparable. The usual lifecycle looks like this:

### Step 1: Requirement gathering and analysis

- Understand the application architecture, technology stack and user base.
- Collect NFRs and SLAs: response time, throughput, concurrency, error rate, availability.
- Identify critical business flows and expected peak periods.
- Clarify what is in scope and out of scope.

### Step 2: Test planning and strategy

- Choose test types (load, stress, soak, spike).
- Define entry and exit criteria, success criteria and risks.
- Decide on tools, environments, team roles and schedule.

### Step 3: Workload modelling

- Identify the most important user journeys and their share of traffic (for example 60% browse, 30% search, 10% checkout).
- Define user counts, ramp-up, think time, pacing and test duration based on production data or analytics.

### Step 4: Test environment and test data setup

- Prepare an environment as close to production as possible (hardware, configuration, data volume, network).
- Create realistic, sufficient and unique test data (users, products, orders).
- Set up monitoring on all layers before the test starts.

### Step 5: Script development

- Record or write scripts for each user journey.
- Add parameterisation (different data per user), correlation (handling dynamic values such as session tokens) and assertions (checks that responses are correct).
- Validate each script with a single user, then a few users.

### Step 6: Test execution

- Run a smoke or baseline test first to confirm that scripts and environment are healthy.
- Execute planned scenarios (load, stress, soak and so on) while monitoring both load generator and system under test.
- Keep each run documented: build version, configuration, time, load profile.

### Step 7: Result analysis

- Compare results with objectives and with the baseline.
- Look at response time percentiles, throughput, error rates and resource utilisation together, not in isolation.
- Correlate slowdowns with server metrics, logs and traces to locate bottlenecks.

### Step 8: Reporting

- Summarise findings in clear language: what was tested, what passed, what failed, and the risk.
- Include graphs, key numbers, bottlenecks and recommendations.
- Give a clear conclusion that stakeholders can act on.

### Step 9: Tuning and retesting

- Developers, DBAs or DevOps fix or tune the identified issues.
- QA re-runs the same tests under the same conditions to confirm improvement and ensure nothing else regressed.
- Repeat until exit criteria are met.

### Step 10: Closure and continuous monitoring

- Archive scripts, data, results and lessons learned.
- Add key performance tests to CI/CD for ongoing regression checks.
- Continue to monitor production and feed real data back into future workload models.

**Quick view of the cycle**

Requirements -> Planning -> Workload model -> Environment and data -> Scripting -> Execution -> Analysis -> Reporting -> Tuning -> Retest -> Closure and monitoring

---

## 7. Role of QA in performance testing

QA is not just the person who "runs JMeter". A QA engineer brings a quality mindset to performance from the start of a project to long after release.

**Responsibilities across the lifecycle**

| Phase | QA responsibilities |
|---|---|
| Requirements | Ask for measurable NFRs, challenge vague statements like "the app should be fast", identify critical flows |
| Planning | Define test strategy, scope, entry/exit criteria, risks and tool selection |
| Design | Build workload models from analytics and production data, plan test data |
| Preparation | Validate environment parity, set up monitoring, create and validate scripts |
| Execution | Run baseline, load, stress, soak and spike tests, observe live behaviour |
| Analysis | Interpret metrics, identify patterns and likely bottlenecks, work with developers and DevOps |
| Reporting | Communicate results with clear evidence, risk assessment and recommendations |
| After release | Keep regression performance checks in CI/CD, compare production metrics with test results |

**Key skills for a QA in this area**

- Solid understanding of the application architecture (web server, application server, database, cache, network).
- Knowledge of HTTP, APIs, status codes, sessions and authentication.
- Hands-on with at least one tool (JMeter, k6, Gatling or Locust) and basic scripting.
- Ability to read monitoring dashboards and logs (Grafana, Prometheus, APM tools).
- Basic statistics: averages, percentiles, standard deviation, and why averages can mislead.
- Clear communication and the ability to explain technical findings to non-technical stakeholders.

**How QA works with other teams**

- **Developers:** share profiling data and reproducible scenarios, discuss root causes.
- **DevOps / SRE:** agree on environment setup, monitoring and pipeline integration.
- **DBAs:** analyse slow queries and indexes.
- **Product / business:** confirm expected traffic, peak events and acceptable response times.

**Common mistakes to avoid**

- Testing on an environment that is much smaller or different from production and trusting the numbers blindly.
- Using unrealistic workloads, no think time or the same test data for every user.
- Looking only at average response time.
- Treating a single test run as proof. Results should be repeatable.
- Not monitoring the load generator itself, which can become the bottleneck.
- Reporting numbers without explaining what they mean for the business.

---

## 8. Basic performance terminology

| Term | Meaning |
|---|---|
| Response time | Time from sending a request to receiving the complete response. The main metric users feel. |
| Latency | Delay before data transfer begins, often network or processing delay. Sometimes used loosely for response time. |
| Throughput | Amount of work done per unit of time, for example requests per second, transactions per second or MB per second. |
| Concurrent users | Users actively interacting with the system at the same moment. |
| Virtual user (VU) | A simulated user created by the test tool that runs a script. |
| Think time | Pause a real user takes between actions (reading, typing). Added to scripts to make load realistic. |
| Pacing | Fixed time between the start of one iteration and the next, used to control the rate of requests. |
| Ramp-up | Gradual increase in the number of virtual users at the start of a test. |
| Ramp-down | Gradual decrease in users at the end of a test. |
| Steady state | Period where load is constant and measurements are most reliable. |
| Transaction | A group of steps treated as one business action (for example "Login" or "Checkout") and timed as a whole. |
| TPS / RPS | Transactions per second / requests per second. |
| Peak load | Highest expected load during normal business operation. |
| Baseline | Reference measurements taken under known conditions, used for comparison. |
| Benchmark | A standard or target against which performance is compared. |
| Error rate | Percentage of failed requests out of total requests. |
| Percentile (P90, P95, P99) | Value below which that percentage of requests fall. P95 of 2 s means 95% of requests finished within 2 s. |
| Average vs. median | Average can be skewed by a few very slow requests, median (P50) shows the typical experience. |
| Bottleneck | The component that limits overall system performance. |
| Scalability | Ability to handle growing load by adding resources (vertical: bigger machine, horizontal: more machines). |
| Capacity | Maximum load the system can handle while meeting its targets. |
| Saturation | Point at which a resource is fully used and extra load only increases delay. |
| Breaking point | Load at which the system fails or errors become unacceptable. |
| Resource utilisation | Usage of CPU, memory, disk I/O and network bandwidth during the test. |
| Garbage collection (GC) | Automatic memory clean-up in languages like Java; long GC pauses can cause latency spikes. |
| Memory leak | Memory that is allocated but never released, causing gradual degradation. |
| SLA / SLO / SLI | Agreement (SLA), target (SLO) and measured indicator (SLI) of service quality. |
| Apdex | A score from 0 to 1 that summarises user satisfaction based on response time thresholds. |
| Correlation | Capturing dynamic values (such as session IDs or tokens) from a response and reusing them in later requests. |
| Parameterisation | Replacing fixed values in a script with variable data so each virtual user behaves differently. |

### Useful relationships

**Little's Law** links concurrency, throughput and time in a stable system:

```
Concurrent users = Throughput x (Response time + Think time)
```

Example: if the system handles 50 transactions per second and each user cycle (response plus think time) takes 10 seconds, about 500 concurrent users are active.

**Error rate**

```
Error rate (%) = (Failed requests / Total requests) x 100
```

**Why percentiles matter:** suppose 100 requests take 1 s each except one that takes 30 s. The average is about 1.3 s, which looks fine, but P99 reveals that some users are having a very bad experience.

---

## 9. Quick revision checklist

- [ ] I can explain performance testing in one sentence, with an example.
- [ ] I can list at least five reasons it is needed (business and technical).
- [ ] I can write a measurable performance objective.
- [ ] I can explain the difference between functional and non-functional testing.
- [ ] I can explain how performance testing differs from performance engineering.
- [ ] I can list the lifecycle steps in order and say what happens in each.
- [ ] I can describe what QA is responsible for before, during and after testing.
- [ ] I can define response time, latency, throughput, concurrency, think time, ramp-up, percentile, bottleneck and error rate.
- [ ] I can apply Little's Law to a simple example.

### Self-check questions

1. Why is average response time alone not enough to judge performance?
2. What is the difference between a load test and a stress test?
3. Why should a performance test environment resemble production?
4. Give two examples of NFRs that could drive a performance test.
5. At which lifecycle step would you add correlation and parameterisation?
6. Which team members would you involve if a test shows slow database queries?

---

*End of Module 01*
