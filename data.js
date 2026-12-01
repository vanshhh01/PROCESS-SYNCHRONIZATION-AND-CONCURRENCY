// Complete structured study content from OS Unit 3 Notes
window.OS_MODULES = [
  {
    id: "concurrency",
    syllabusOrder: 1,
    studyOrder: 10,
    group: "Foundations",
    title: "Concurrent Processes & Principles",
    shortTitle: "Concurrency & Principles",
    badge: "1–2",
    tldr: "Multiple processes make progress in overlapping time periods — either by taking turns on one CPU (Interleaved) or running truly in parallel on multiple CPUs (Simultaneous).",
    simId: "concurrency",
    definition: "Concurrent processes are two or more processes that execute during overlapping time periods and share system resources (e.g., P1 downloading a file, P2 playing music, P3 browsing the web).",
    sections: [
      {
        title: "Types of Concurrency",
        items: [
          "<strong>Interleaved Concurrency:</strong> Processes execute by taking rapid turns (time-slicing / context switching) on a <em>single CPU</em>.",
          "<strong>Simultaneous Concurrency:</strong> Multiple processes execute at the <em>exact same instant</em> across <em>multiple CPUs/cores</em>."
        ]
      },
      {
        title: "6 Core Principles of Concurrency",
        items: [
          "<strong>1. Mutual Exclusion:</strong> Only one process can access a shared resource at a time.",
          "<strong>2. Synchronization:</strong> Processes coordinate their execution order.",
          "<strong>3. Communication:</strong> Processes exchange information (IPC).",
          "<strong>4. Deadlock:</strong> Processes wait indefinitely for resources held by each other.",
          "<strong>5. Starvation:</strong> A process waits indefinitely because others continuously get the resource.",
          "<strong>6. Race Condition:</strong> Output depends on the order of execution of processes."
        ]
      }
    ],
    pros: [
      "Better CPU utilization",
      "Increased system throughput",
      "Faster overall execution",
      "Better resource utilization"
    ],
    cons: [
      "Race conditions",
      "Deadlocks",
      "Synchronization problems",
      "Data inconsistency"
    ],
    examTip: "In exams, clearly draw the 1-CPU time-slicing diagram vs multi-CPU parallel diagram when asked about Types of Concurrency, and list all 6 principles!",
    quiz: {
      q: "Which type of concurrency occurs on a single-core CPU where processes take turns?",
      options: [
        "Simultaneous Concurrency",
        "Interleaved Concurrency",
        "Distributed Concurrency",
        "Deadlocked Concurrency"
      ],
      answer: 1,
      explain: "Interleaved concurrency switches rapidly between processes on a single CPU so they overlap in time."
    }
  },
  {
    id: "race-condition",
    syllabusOrder: 2,
    studyOrder: 11,
    group: "Foundations",
    title: "Race Condition",
    shortTitle: "Race Condition",
    badge: "3",
    tldr: "When two processes read and update shared data simultaneously without protection, updates overwrite each other and the final answer depends on timing!",
    simId: "race",
    definition: "A race condition occurs when multiple processes access and modify shared data simultaneously, and the final result depends on their execution order.",
    sections: [
      {
        title: "Classic X = 5 Example (Expected: 7, Buggy Result: 6)",
        items: [
          "Initially shared variable <code>X = 5</code>. Both P1 and P2 execute <code>X = X + 1</code>.",
          "Step 1: P1 reads <code>X</code> (gets 5).",
          "Step 2: Context switch! P2 reads <code>X</code> (also gets 5 before P1 writes!).",
          "Step 3: P1 computes <code>5 + 1</code> and writes <code>X = 6</code>.",
          "Step 4: P2 computes <code>5 + 1</code> and overwrites <code>X = 6</code>.",
          "<strong>Solution:</strong> Protect the update using mutex locks or semaphores."
        ]
      }
    ],
    pros: [],
    cons: [],
    examTip: "Always include the 4-row trace table (Step, Process, Operation, X) showing X=5 ending up as X=6 instead of 7. Examiners love that table!",
    quiz: {
      q: "If X = 5 initially and P1 and P2 both read X before either writes X + 1, what is the final value of X?",
      options: ["5", "6", "7", "8"],
      answer: 1,
      explain: "Both P1 and P2 read 5, add 1 to their local copies, and write 6 — losing one increment."
    }
  },
  {
    id: "csp",
    syllabusOrder: 3,
    studyOrder: 1,
    group: "Core Synchronization",
    title: "Critical Section Problem (CSP)",
    shortTitle: "Critical Section Problem",
    badge: "4",
    tldr: "The foundational problem of OS synchronization: how to let processes safely enter shared-resource code while guaranteeing Mutual Exclusion, Progress, and Bounded Waiting.",
    simId: "csp",
    definition: "A Critical Section is the segment of code where a process accesses or modifies shared resources (e.g., updating a shared bank balance). The CSP is designing a protocol so processes cooperate safely.",
    sections: [
      {
        title: "4 Sections of a Synchronized Process",
        items: [
          "<strong>1. Entry Section:</strong> Requests permission to enter the critical section.",
          "<strong>2. Critical Section:</strong> Accesses/modifies shared resources.",
          "<strong>3. Exit Section:</strong> Releases the lock/resource.",
          "<strong>4. Remainder Section:</strong> Executes non-shared code."
        ]
      },
      {
        title: "Three Mandatory Requirements (Exam Core)",
        items: [
          "<strong>1. Mutual Exclusion:</strong> Only one process can execute inside its critical section at a time.",
          "<strong>2. Progress:</strong> If no process is inside the critical section, selecting the next process cannot be postponed indefinitely by processes in their remainder section.",
          "<strong>3. Bounded Waiting:</strong> There must be a limit on how many times other processes can enter the critical section after a process requests entry, before its request is granted (no starvation)."
        ]
      }
    ],
    pros: [],
    cons: [],
    examTip: "Memorize the 4 process sections (Entry -> Critical -> Exit -> Remainder) AND the 3 requirements (Mutual Exclusion, Progress, Bounded Waiting). Almost every exam asks this!",
    quiz: {
      q: "Which CSP requirement prevents a process from waiting forever while other processes keep cutting ahead?",
      options: [
        "Mutual Exclusion",
        "Progress",
        "Bounded Waiting",
        "Simultaneous Execution"
      ],
      answer: 2,
      explain: "Bounded Waiting places an upper bound on how many times others can enter before a waiting process gets its turn."
    }
  },
  {
    id: "peterson",
    syllabusOrder: 4,
    studyOrder: 2,
    group: "Core Synchronization",
    title: "Peterson's Algorithm (Software Solution)",
    shortTitle: "Peterson's Algorithm",
    badge: "5",
    tldr: "A classic polite two-process software protocol: raise your own flag, yield the turn to the other process, and wait only if the other wants in AND it's their turn.",
    simId: "peterson",
    definition: "Peterson's Algorithm is a software-based solution to the critical section problem for two processes using two shared variables: boolean flag[2] and int turn.",
    code: [
      "// Shared: boolean flag[2] = {false, false}; int turn;",
      "// For Process Pi (other = Pj):",
      "flag[i] = true;            // 1. I want to enter",
      "turn = j;                  // 2. Politely give turn to other",
      "while (flag[j] && turn == j); // 3. Busy wait if other wants & has turn",
      "    /* CRITICAL SECTION */ // 4. Safe exclusive access",
      "flag[i] = false;           // 5. Done, exit section",
      "    /* REMAINDER SECTION */"
    ],
    sections: [
      {
        title: "How It Works",
        items: [
          "<code>flag[i] = true</code> announces process Pi wants to enter.",
          "<code>turn = j</code> politely yields priority to the other process Pj.",
          "Even if both set <code>flag = true</code> simultaneously, <code>turn</code> can hold only ONE value (0 or 1), so one process breaks out of the <code>while</code> loop and enters CS!",
          "On exit, Pi sets <code>flag[i] = false</code>, allowing Pj to enter immediately."
        ]
      }
    ],
    pros: [
      "Satisfies Mutual Exclusion",
      "Satisfies Progress",
      "Satisfies Bounded Waiting",
      "Purely software (no special hardware instruction needed in classical model)"
    ],
    cons: [
      "Works only for two processes",
      "Uses busy waiting (wastes CPU cycles)",
      "Not directly safe on modern out-of-order CPUs without memory barriers"
    ],
    examTip: "Be ready to prove all 3 CSP properties for Peterson's Algorithm in 7–10 mark answers, especially why 'turn' breaks ties when both flags are true!",
    quiz: {
      q: "In Peterson's Algorithm, if both P0 and P1 set flag=true and P0 sets turn=1 then P1 sets turn=0 last, who enters the Critical Section first?",
      options: [
        "P1 enters first",
        "P0 enters first",
        "Both deadlock",
        "Both enter together"
      ],
      answer: 1,
      explain: "Since turn ends up as 0, P0's condition (flag[1] && turn == 1) is false, so P0 enters while P1 waits!"
    }
  },
  {
    id: "test-and-set",
    syllabusOrder: 5,
    studyOrder: 3,
    group: "Core Synchronization",
    title: "Test-and-Set & Hardware Locks",
    shortTitle: "Test-and-Set",
    badge: "6",
    tldr: "An indivisible (atomic) CPU instruction that reads a lock and sets it to true in one unbreakable hardware step, preventing two processes from grabbing the lock together.",
    simId: "testandset",
    definition: "Test-and-Set is a hardware-supported atomic instruction used to implement mutual exclusion by reading a boolean lock and setting it to true in a single indivisible operation.",
    code: [
      "boolean TestAndSet(boolean *lock) {",
      "    boolean old = *lock;   // Read current lock value",
      "    *lock = true;          // Atomically set lock to true",
      "    return old;            // Return previous value",
      "}",
      "// Process usage (initially lock = false):",
      "while (TestAndSet(&lock)); // Busy wait until old == false",
      "    /* CRITICAL SECTION */",
      "lock = false;              // Release lock"
    ],
    sections: [
      {
        title: "Step-by-Step Execution",
        items: [
          "Initially <code>lock = false</code>.",
          "First process calls <code>TestAndSet(&lock)</code>: gets <code>old = false</code>, sets <code>lock = true</code>, exits <code>while</code> loop and enters CS.",
          "Any competing process calling <code>TestAndSet(&lock)</code> gets <code>old = true</code> (and keeps <code>lock = true</code>), so it spins in the <code>while</code> loop.",
          "When the first process finishes CS, it sets <code>lock = false</code>."
        ]
      }
    ],
    pros: [
      "Provides Mutual Exclusion",
      "Simple hardware implementation",
      "Atomic (cannot be interrupted mid-operation)",
      "Supports multiple processes (unlike Peterson's)"
    ],
    cons: [
      "Uses busy waiting (spinlock wastes CPU)",
      "Can cause starvation",
      "Does NOT guarantee Bounded Waiting"
    ],
    examTip: "Key exam contrast: Test-and-Set supports N processes via hardware, whereas Peterson's supports 2 processes in software — and basic Test-and-Set does NOT guarantee Bounded Waiting!",
    quiz: {
      q: "If lock is currently true and Process P2 executes TestAndSet(&lock), what does it return and what happens to lock?",
      options: [
        "Returns false; lock becomes false",
        "Returns true; lock stays true",
        "Returns false; lock becomes true",
        "Blocks without returning"
      ],
      answer: 1,
      explain: "old = *lock (true), *lock is set to true, and it returns true — so P2 stays in the while loop."
    }
  },
  {
    id: "mutex",
    syllabusOrder: 6,
    studyOrder: 4,
    group: "Core Synchronization",
    title: "Mutex Locks",
    shortTitle: "Mutex Locks",
    badge: "7",
    tldr: "The simplest locking tool in practice: whoever calls acquire() owns the lock until that same owner calls release().",
    simId: "mutex",
    definition: "A Mutex (Mutual Exclusion) Lock is a synchronization mechanism that allows only one process or thread to access a shared resource at a time using acquire() and release().",
    code: [
      "acquire(lock);             // Wait until lock is available, then lock it",
      "    /* CRITICAL SECTION */",
      "release(lock);             // Unlock so another process can acquire"
    ],
    sections: [
      {
        title: "Key Characteristics of a Mutex",
        items: [
          "<strong>Two operations:</strong> <code>acquire()</code> locks the resource; <code>release()</code> unlocks it.",
          "<strong>Ownership:</strong> A mutex is owned by the process/thread that acquired it — only the owner should call <code>release()</code>.",
          "<strong>Spinlock variant:</strong> If <code>acquire()</code> loops checking <code>available</code>, it causes busy waiting (useful for very short locks on multicore CPUs)."
        ]
      }
    ],
    pros: [
      "Prevents race conditions",
      "Ensures mutual exclusion cleanly",
      "Easy to read and use around critical sections"
    ],
    cons: [
      "Improper usage (e.g., forgetting release or double lock) can cause deadlocks",
      "Can cause starvation",
      "Spinlock mutexes waste CPU via busy waiting"
    ],
    examTip: "Remember the golden Mutex vs Semaphore point: Mutex is a LOCKING mechanism with OWNERSHIP (only the owner unlocks it); Semaphore is a SIGNALING mechanism with NO strict ownership!",
    quiz: {
      q: "Which statement is TRUE about a standard Mutex Lock?",
      options: [
        "Any random process can unlock a mutex held by P1",
        "It uses P() and V() counting up to N",
        "It has ownership: only the process that acquired it releases it",
        "It allows up to 5 processes inside CS simultaneously"
      ],
      answer: 2,
      explain: "A mutex has ownership — the thread/process that calls acquire() is responsible for calling release()."
    }
  },
  {
    id: "semaphores",
    syllabusOrder: 7,
    studyOrder: 5,
    group: "Core Synchronization",
    title: "Semaphores (Binary & Counting)",
    shortTitle: "Semaphores",
    badge: "8",
    tldr: "An integer counter controlled strictly by two atomic operations — wait()/P() to claim a resource and signal()/V() to release or notify.",
    simId: "semaphore",
    definition: "A semaphore is an integer synchronization variable accessed only through two standard atomic operations: wait() [also called P()] and signal() [also called V()].",
    code: [
      "// Binary Semaphore (Mutual Exclusion, S = 1):",
      "wait(mutex);               // P(): decrement; block if unavailable",
      "    /* CRITICAL SECTION */",
      "signal(mutex);             // V(): increment; wake a waiting process",
      "",
      "// Counting Semaphore (Resource Pool, e.g., 5 Printers):",
      "semaphore printer = 5;",
      "wait(printer);             // Claims 1 printer (5 -> 4 -> ... -> 0)",
      "    /* Use Printer */",
      "signal(printer);           // Frees 1 printer"
    ],
    sections: [
      {
        title: "Binary vs Counting Semaphore",
        items: [
          "<strong>Binary Semaphore:</strong> Values only <code>0</code> (unavailable) or <code>1</code> (available). Used for Mutual Exclusion (1 resource).",
          "<strong>Counting Semaphore:</strong> Values from <code>0</code> to <code>N</code>. Controls multiple identical resource instances (e.g., 5 printers)."
        ]
      },
      {
        title: "Blocking Implementation Advantage",
        items: [
          "Instead of busy waiting (spinning), modern semaphores place waiting processes into a <strong>waiting queue</strong> (<code>block()</code>) and wake them up with <code>wakeup()</code> inside <code>signal()</code>."
        ]
      }
    ],
    pros: [
      "Prevents race conditions",
      "Synchronizes execution order across processes",
      "Manages pools of multiple resources (counting)",
      "Supports blocking instead of busy waiting"
    ],
    cons: [
      "Incorrect wait/signal order can easily cause deadlocks",
      "Can cause starvation",
      "Harder to debug in large programs"
    ],
    examTip: "In exams, remember P() = Proberen (test/wait, decrements) and V() = Verhogen (increment/signal). Be ready to write BOTH tables: Binary vs Counting AND Mutex vs Semaphore!",
    quiz: {
      q: "A counting semaphore is initialized to 4. After 6 wait() operations and 3 signal() operations, what is its value?",
      options: ["1", "2", "-1", "7"],
      answer: 0,
      explain: "4 - 6 + 3 = 1. (Note: in blocking implementation negative values show waiting count, or 1 if 3 woke up and released)."
    }
  },
  {
    id: "producer-consumer",
    syllabusOrder: 9,
    studyOrder: 6,
    group: "Classical Problems",
    title: "Producer–Consumer Problem",
    shortTitle: "Producer–Consumer",
    badge: "10.1",
    tldr: "A Producer fills a bounded N-slot buffer while a Consumer empties it, coordinated by three semaphores: mutex (1), empty (N), and full (0).",
    simId: "producer-consumer",
    definition: "A classical synchronization problem where a Producer generates items into a shared bounded buffer of size N and a Consumer removes them, avoiding buffer overflow, underflow, and race conditions.",
    code: [
      "// Semaphores: mutex = 1, empty = N, full = 0",
      "// PRODUCER:                  // CONSUMER:",
      "while (true) {                while (true) {",
      "  produce_item();               wait(full);",
      "  wait(empty);                  wait(mutex);",
      "  wait(mutex);                  remove_item_from_buffer();",
      "  add_item_to_buffer();         signal(mutex);",
      "  signal(mutex);                signal(empty);",
      "  signal(full);                 consume_item();",
      "}"
    ],
    sections: [
      {
        title: "Why Each Semaphore Matters",
        items: [
          "<strong><code>mutex = 1</code>:</strong> Ensures Producer and Consumer never modify the buffer simultaneously.",
          "<strong><code>empty = N</code>:</strong> Counts free slots; blocks Producer when buffer is full (<code>empty == 0</code>).",
          "<strong><code>full = 0</code>:</strong> Counts filled slots; blocks Consumer when buffer is empty (<code>full == 0</code>)."
        ]
      },
      {
        title: "Critical Order Warning!",
        items: [
          "Always call <code>wait(empty)</code> / <code>wait(full)</code> <strong>BEFORE</strong> <code>wait(mutex)</code>! If reversed, a Producer holding <code>mutex</code> while waiting on <code>empty</code> causes Deadlock!"
        ]
      }
    ],
    pros: [],
    cons: [],
    examTip: "Always include the 3-semaphore table (mutex=1, empty=N, full=0), both Producer and Consumer pseudocode, and mention the bakery real-life analogy!",
    quiz: {
      q: "In Producer–Consumer with buffer size N = 5, what are the initial values of (mutex, empty, full)?",
      options: ["(0, 5, 1)", "(1, 5, 0)", "(1, 0, 5)", "(5, 1, 0)"],
      answer: 1,
      explain: "mutex=1 (buffer unlocked), empty=5 (all 5 slots free), full=0 (no items yet)."
    }
  },
  {
    id: "ipc",
    syllabusOrder: 8,
    studyOrder: 7,
    group: "Communication",
    title: "Inter-Process Communication (IPC)",
    shortTitle: "IPC Models",
    badge: "9",
    tldr: "Processes exchange data in two ways: sharing a fast common memory region (Shared Memory) or letting the OS kernel pass messages via send()/receive() (Message Passing).",
    simId: "ipc",
    definition: "Inter-Process Communication (IPC) is a mechanism that allows two or more independent or cooperating processes to communicate and exchange data.",
    sections: [
      {
        title: "Model A: Shared Memory",
        items: [
          "OS creates a shared memory segment; processes attach to it and read/write directly at memory speed.",
          "<strong>Best for:</strong> Large amounts of data requiring high throughput.",
          "<strong>Catch:</strong> Processes must manage synchronization (mutex/semaphores) themselves to prevent race conditions."
        ]
      },
      {
        title: "Model B: Message Passing",
        items: [
          "Processes exchange discrete packets using <code>send(message)</code> and <code>receive(message)</code> via OS kernel.",
          "<strong>Best for:</strong> Smaller messages, distributed systems, and strong process isolation.",
          "<strong>Catch:</strong> Slower than shared memory due to system calls and copying through the kernel."
        ]
      }
    ],
    pros: [],
    cons: [],
    examTip: "Draw two clear diagrams side-by-side in the exam: (A) Process A & B both pointing into a Shared Memory box inside RAM, and (B) Process A -> Kernel Message Queue -> Process B.",
    quiz: {
      q: "Which IPC model is generally faster for exchanging large volumes of data once set up?",
      options: [
        "Message Passing",
        "Shared Memory",
        "Busy Waiting",
        "Sleeping Barber"
      ],
      answer: 1,
      explain: "Shared Memory operates at direct RAM access speed without kernel system calls per read/write."
    }
  },
  {
    id: "dining-philosophers",
    syllabusOrder: 10,
    studyOrder: 8,
    group: "Classical Problems",
    title: "Dining Philosophers Problem",
    shortTitle: "Dining Philosophers",
    badge: "10.2",
    tldr: "Five philosophers around a circular table need two forks each. If all grab their left fork simultaneously, everyone waits forever — a classic visual of Deadlock!",
    simId: "dining",
    definition: "A classical synchronization problem illustrating deadlock, starvation, and resource allocation where 5 philosophers alternate between thinking and eating using 5 shared forks.",
    sections: [
      {
        title: "Why Deadlock Happens (Coffman's 4 Conditions)",
        items: [
          "<strong>1. Mutual Exclusion:</strong> Only one philosopher can hold a fork at a time.",
          "<strong>2. Hold and Wait:</strong> Each holds their left fork while waiting for their right fork.",
          "<strong>3. No Preemption:</strong> A fork cannot be forcibly snatched from a philosopher.",
          "<strong>4. Circular Wait:</strong> P0 waits on P1 -> P2 -> P3 -> P4 -> P0 in a cycle."
        ]
      },
      {
        title: "4 Exam-Ready Solutions",
        items: [
          "<strong>1. Max 4 Seated:</strong> Allow at most 4 philosophers at the table at once (breaks Circular Wait).",
          "<strong>2. Atomic Both Forks:</strong> Pick up both forks only if BOTH are free inside a critical section (breaks Hold & Wait).",
          "<strong>3. Waiter / Arbitrator:</strong> A central waiter grants permission before picking forks.",
          "<strong>4. Asymmetric / Fork Ordering:</strong> Odd philosophers pick left first, even pick right first (breaks Circular Wait)."
        ]
      }
    ],
    pros: [],
    cons: [],
    examTip: "Always list all 4 deadlock conditions AND at least 3–4 solutions (Max 4 seated, Both forks together, Waiter, Fork ordering) for full marks!",
    quiz: {
      q: "If all 5 philosophers pick up their left fork at the exact same moment, which condition completes the deadlock?",
      options: [
        "Bounded Waiting",
        "Circular Wait",
        "Progress",
        "Simultaneous Concurrency"
      ],
      answer: 1,
      explain: "Every philosopher holds one fork and waits on the neighbor in a closed ring — Circular Wait."
    }
  },
  {
    id: "sleeping-barber",
    syllabusOrder: 11,
    studyOrder: 9,
    group: "Classical Problems",
    title: "Sleeping Barber Problem",
    shortTitle: "Sleeping Barber",
    badge: "10.3",
    tldr: "One barber, one barber chair, N waiting chairs. No customers? Barber sleeps. Shop full? Customer leaves. Coordinated via customers, barber, and mutex semaphores.",
    simId: "barber",
    definition: "A classical synchronization problem involving one barber, one barber chair, and N waiting chairs, demonstrating wakeup signaling and bounded waiting-room management.",
    code: [
      "// Semaphores: customers = 0, barber = 0, mutex = 1; int waiting = 0;",
      "// BARBER:                      // CUSTOMER:",
      "while (true) {                  wait(mutex);",
      "  wait(customers);              if (waiting < N) {",
      "  wait(mutex);                    waiting++;",
      "  waiting--;                      signal(customers);",
      "  signal(barber);                 signal(mutex);",
      "  signal(mutex);                  wait(barber);",
      "  cut_hair();                     get_haircut();",
      "}                               } else {",
      "                                  signal(mutex);",
      "                                  leave_shop();",
      "                                }"
    ],
    sections: [
      {
        title: "4 Operating Cases",
        items: [
          "<strong>Case 1 (No customers):</strong> Barber sleeps on <code>wait(customers)</code>.",
          "<strong>Case 2 (Customer arrives to sleeping barber):</strong> Customer increments <code>waiting</code>, calls <code>signal(customers)</code> to wake barber.",
          "<strong>Case 3 (Barber busy, chair free):</strong> Customer sits in waiting room and waits on <code>wait(barber)</code>.",
          "<strong>Case 4 (All N chairs full):</strong> Customer releases <code>mutex</code> and leaves the shop immediately."
        ]
      }
    ],
    pros: [],
    cons: [],
    examTip: "Be sure to explain why mutex protects the shared integer 'waiting' while customers & barber semaphores handle sleep/wakeup signaling!",
    quiz: {
      q: "In the Sleeping Barber Problem, what happens if a new customer arrives when waiting == N?",
      options: [
        "The customer wakes the barber immediately",
        "The customer waits outside in busy waiting",
        "The customer releases mutex and leaves the shop",
        "The barber creates an extra chair"
      ],
      answer: 2,
      explain: "Since all N waiting chairs are occupied (waiting == N), the customer goes to the else branch: signal(mutex) and leave_shop()."
    }
  },
  {
    id: "differences",
    syllabusOrder: 12,
    studyOrder: 12,
    group: "Exam Arena",
    title: "Important Exam Differences",
    shortTitle: "Comparison Tables",
    badge: "Diff",
    tldr: "Side-by-side comparison matrices + interactive flashcard drill for every high-frequency 'Differentiate between...' exam question.",
    simId: "differences",
    definition: "Quick-compare tables covering Deadlock vs Starvation, Busy Waiting vs Blocking, Peterson's vs Test-and-Set, Binary vs Counting Semaphore, Mutex vs Semaphore, and Shared Memory vs Message Passing.",
    sections: [],
    pros: [],
    cons: [],
    examTip: "Write differences in clean 2-column tables with 4–5 crisp points plus 1 concrete example row — that format scores maximum marks quickly!"
  },
  {
    id: "exam-arena",
    syllabusOrder: 13,
    studyOrder: 13,
    group: "Exam Arena",
    title: "Exam Questions & Revision Sheet",
    shortTitle: "Exam Bank & Cheat Sheet",
    badge: "Exam",
    tldr: "All 1-Mark, 3-Mark, and 7–10 Mark exam questions with toggleable model answers, plus your Last-Minute Revision Sheet.",
    simId: "exam",
    definition: "Test yourself with every question from your syllabus notes, reveal structured exam-ready answers, and scan the 17-topic Last-Minute Revision Sheet.",
    sections: [],
    pros: [],
    cons: [],
    examTip: "Test yourself on the 1-Mark questions without peeking first, then outline the diagrams/tables for 3-Mark and 7–10 Mark answers!"
  }
];

window.DIFFERENCES_DATA = [
  {
    title: "1. Deadlock vs Starvation",
    left: "Deadlock",
    right: "Starvation",
    rows: [
      ["Processes wait indefinitely for each other", "A process waits indefinitely for resources"],
      ["Usually involves circular waiting", "Caused by unfair resource allocation / scheduling"],
      ["No involved process can progress", "Other processes continue executing"],
      ["Example: Dining Philosophers (all grab left fork)", "Example: Low-priority process never gets CPU"]
    ]
  },
  {
    title: "2. Busy Waiting vs Blocking",
    left: "Busy Waiting",
    right: "Blocking",
    rows: [
      ["Process continuously checks a condition in a loop", "Process sleeps (suspended) while waiting"],
      ["Consumes CPU cycles needlessly", "Does not continuously consume CPU"],
      ["Also called spinning", "Process waits in a waiting queue"],
      ["Example: Spinlock / Peterson's / Test-and-Set", "Example: Blocking Semaphore"]
    ]
  },
  {
    title: "3. Peterson's Algorithm vs Test-and-Set",
    left: "Peterson's Algorithm",
    right: "Test-and-Set",
    rows: [
      ["Software solution", "Hardware atomic instruction"],
      ["Uses flag[2] and turn variables", "Uses a shared boolean lock variable"],
      ["Designed for 2 processes only", "Supports multiple (N) processes"],
      ["Ensures Bounded Waiting", "Does NOT guarantee Bounded Waiting"],
      ["Uses busy waiting", "Uses busy waiting"]
    ]
  },
  {
    title: "4. Binary vs Counting Semaphore",
    left: "Binary Semaphore",
    right: "Counting Semaphore",
    rows: [
      ["Has only values 0 and 1", "Can have values from 0 to N"],
      ["Controls 1 resource at a time", "Controls multiple resource instances"],
      ["Used mainly for mutual exclusion", "Used for resource pool management"],
      ["Example: 1 shared printer / CS lock", "Example: Pool of 5 printers"]
    ]
  },
  {
    title: "5. Mutex vs Semaphore",
    left: "Mutex",
    right: "Semaphore",
    rows: [
      ["Locking mechanism", "Signaling mechanism"],
      ["Usually binary (locked / unlocked)", "Can be binary (0/1) or counting (0..N)"],
      ["Has strict ownership", "Generally no ownership"],
      ["Only the owner unlocks (releases) it", "Any process can call signal() / V()"],
      ["Used for mutual exclusion", "Used for synchronization & resource management"]
    ]
  },
  {
    title: "6. Shared Memory vs Message Passing (IPC)",
    left: "Shared Memory",
    right: "Message Passing",
    rows: [
      ["Uses a common memory region", "Uses OS-delivered messages (send/receive)"],
      ["Very fast communication (RAM speed)", "Comparatively slower (system calls)"],
      ["Requires programmer synchronization", "OS handles message synchronization"],
      ["Suitable for large volumes of data", "Suitable for smaller messages & isolation"]
    ]
  }
];

window.EXAM_QUESTIONS = {
  oneMark: [
    { q: "1. Define concurrency.", a: "Concurrency is the execution of two or more processes during overlapping time periods while sharing system resources (interleaved on 1 CPU or simultaneous on multiple CPUs)." },
    { q: "2. What is a race condition?", a: "A situation where multiple processes access and modify shared data simultaneously and the final output depends on their execution order." },
    { q: "3. Define critical section.", a: "The part of a program where a process accesses or modifies shared resources." },
    { q: "4. What is mutual exclusion?", a: "A synchronization requirement ensuring that only one process can execute inside its critical section (or access a shared resource) at a time." },
    { q: "5. Name three requirements of CSP.", a: "1) Mutual Exclusion, 2) Progress, 3) Bounded Waiting." },
    { q: "6. What is Peterson's Algorithm?", a: "A software-based solution to the Critical Section Problem for two processes using shared flag[2] and turn variables." },
    { q: "7. What is Test-and-Set?", a: "A hardware-supported atomic instruction that reads a lock variable and sets it to true in a single indivisible operation." },
    { q: "8. Define mutex lock.", a: "A synchronization lock with ownership that allows only one process/thread into a critical section using acquire() and release()." },
    { q: "9. What is a semaphore?", a: "An integer synchronization variable accessed only through two atomic operations: wait()/P() and signal()/V()." },
    { q: "10. What are P() and V() operations?", a: "P() / wait() decrements the semaphore and blocks if unavailable; V() / signal() increments the semaphore and wakes up a waiting process." },
    { q: "11. Define binary semaphore.", a: "A semaphore that takes only two values: 0 (unavailable) and 1 (available), used for mutual exclusion." },
    { q: "12. Define counting semaphore.", a: "A semaphore with integer values from 0 to N used to manage access to N identical instances of a resource." },
    { q: "13. What is IPC?", a: "Inter-Process Communication — mechanisms allowing processes to communicate and exchange data." },
    { q: "14. Name two IPC models.", a: "1) Shared Memory Model, 2) Message Passing Model." },
    { q: "15. What is deadlock?", a: "A state where two or more processes wait indefinitely for resources held by each other, so none can proceed." },
    { q: "16. What is starvation?", a: "A condition where a process waits indefinitely for a resource because other processes continuously get priority." },
    { q: "17. What is busy waiting?", a: "When a process repeatedly checks a condition in a loop (spinning) while waiting, consuming CPU time." },
    { q: "18. What is a shared buffer?", a: "A common memory area used by producers to store items and consumers to retrieve items." },
    { q: "19. What is the Dining Philosophers Problem?", a: "A classical problem of 5 philosophers sharing 5 forks around a circular table, illustrating deadlock and resource allocation." },
    { q: "20. What is the Sleeping Barber Problem?", a: "A classical synchronization problem with 1 barber, 1 barber chair, and N waiting chairs illustrating wakeup signaling and bounded waiting." }
  ],
  threeMark: [
    { q: "1. Explain the principles of concurrency.", a: "Cover the 6 key principles: Mutual Exclusion (1 process at a time), Synchronization (coordinating order), Communication (IPC data exchange), Deadlock (mutual indefinite wait), Starvation (unfair indefinite delay), and Race Condition (order-dependent buggy output)." },
    { q: "2. Explain race conditions with an example.", a: "Define race condition, then show X=5 with P1 & P2 both doing X=X+1: P1 reads 5, P2 reads 5, P1 writes 6, P2 writes 6 -> final X=6 instead of 7. Mention mutex/semaphores as the fix." },
    { q: "3. Explain the Critical Section Problem and its requirements.", a: "Define Critical Section and the 4 sections (Entry, Critical, Exit, Remainder), then explain the 3 mandatory requirements: Mutual Exclusion, Progress, and Bounded Waiting." },
    { q: "4. Explain Peterson's Algorithm.", a: "Mention shared variables flag[2] and turn, write the P0/P1 entry/exit code, and explain how setting flag[i]=true and turn=j satisfies Mutual Exclusion, Progress, and Bounded Waiting for 2 processes." },
    { q: "5. Explain Test-and-Set with an algorithm.", a: "Define it as an atomic hardware instruction, show boolean TestAndSet(boolean *lock) saving old=*lock, setting *lock=true, returning old, and the while(TestAndSet(&lock)) loop; note pros (atomic, N processes) and cons (busy wait, no bounded waiting)." },
    { q: "6. Explain Mutex Locks.", a: "Define Mutex (Mutual Exclusion lock with ownership), show acquire() / CS / release(), explain how only the owner unlocks it, and state advantages (prevents race conditions) & disadvantages (deadlock if misused, spinlock busy waiting)." },
    { q: "7. Differentiate between binary and counting semaphores.", a: "Table comparing values (0/1 vs 0..N), resource count (1 vs N instances), main purpose (mutual exclusion vs resource pool management), and examples (1 printer vs 5 printers)." },
    { q: "8. Differentiate between mutex and semaphore.", a: "Table: Locking vs Signaling mechanism; binary state vs binary/counting; ownership (owner unlocks) vs no ownership (any process can signal); mutual exclusion vs synchronization & resource counting." },
    { q: "9. Explain shared memory and message passing.", a: "Shared Memory: OS maps common RAM region, fast direct access, requires programmer sync. Message Passing: OS handles send(msg)/receive(msg) via kernel, better isolation, slower due to syscalls." },
    { q: "10. Differentiate between shared memory and message passing.", a: "Table comparing medium (common RAM vs messages), speed (faster vs slower), synchronization responsibility (user/processes vs OS), and best use case (large data vs small messages)." },
    { q: "11. Explain the Producer–Consumer Problem.", a: "Describe Producer adding to N-slot buffer and Consumer removing. State the 3 hazards (full buffer, empty buffer, concurrent access) and how semaphores mutex=1, empty=N, full=0 solve them." },
    { q: "12. Explain the Dining Philosophers Problem.", a: "Describe 5 philosophers, 5 forks, alternating think/eat. Show how all 5 picking left fork simultaneously causes deadlock (4 Coffman conditions) and state 3–4 fixes (max 4 seated, wait for both forks, waiter, fork ordering)." },
    { q: "13. Explain the Sleeping Barber Problem.", a: "Describe 1 barber, 1 chair, N waiting chairs. Explain all 4 cases (sleep when empty, customer wakes barber, customer waits in chair, customer leaves when full) and the 3 semaphores (customers=0, barber=0, mutex=1)." },
    { q: "14. Differentiate between deadlock and starvation.", a: "Table: Mutual indefinite wait vs unfair indefinite delay; circular wait vs priority/scheduling unfairness; zero progress vs others still progress; Dining Philosophers vs low-priority CPU starvation." }
  ],
  longMark: [
    { q: "1. Explain Peterson's Algorithm with its working and properties.", a: "Structure: (1) Definition & 2-process scope, (2) Shared data structures flag[2] & turn, (3) Full C pseudocode for P0 & P1, (4) Step-by-step trace when both request simultaneously, (5) Proof of Mutual Exclusion, Progress, Bounded Waiting, (6) Advantages & Disadvantages." },
    { q: "2. Explain semaphores and their types with suitable examples.", a: "Structure: (1) Definition & atomic wait()/P() and signal()/V(), (2) Busy-wait vs blocking queue implementation, (3) Binary Semaphore with CS code, (4) Counting Semaphore with 5-Printers example, (5) Comparison tables (Binary vs Counting, Mutex vs Semaphore), (6) Pros & Cons." },
    { q: "3. Explain the Producer–Consumer Problem using semaphores.", a: "Structure: (1) Problem definition & bounded buffer diagram, (2) 3 problem conditions (full, empty, race condition), (3) Semaphore table (mutex=1, empty=N, full=0), (4) Full Producer & Consumer pseudocode, (5) Why wait(empty/full) precedes wait(mutex), (6) Bakery analogy." },
    { q: "4. Explain the Dining Philosophers Problem and its solutions.", a: "Structure: (1) Circular table diagram (5 philosophers, 5 forks), (2) Deadlock scenario when all grab left fork, (3) 4 Necessary Conditions for Deadlock (Mutual Exclusion, Hold & Wait, No Preemption, Circular Wait), (4) Detailed 4 solutions (Max 4, Atomic pick, Waiter, Asymmetric fork ordering)." },
    { q: "5. Explain the Sleeping Barber Problem with a semaphore-based solution.", a: "Structure: (1) Problem setup (1 barber, 1 chair, N waiting chairs), (2) All 4 behavioral cases, (3) Semaphore table (customers=0, barber=0, mutex=1, waiting=0), (4) Full Barber & Customer pseudocode, (5) Walk through wakeup & full-shop scenarios." },
    { q: "6. Explain IPC models with suitable diagrams and differences.", a: "Structure: (1) IPC definition, (2) Shared Memory architecture diagram + working + pros/cons, (3) Message Passing architecture diagram + send()/receive() + pros/cons, (4) Complete comparison table." }
  ]
};

window.REVISION_SHEET = [
  ["Concurrency", "Multiple processes execute in overlapping time (Interleaved / Simultaneous)"],
  ["Race Condition", "Output depends on execution order (X=5 -> 6 instead of 7)"],
  ["Critical Section", "Code segment accessing shared resources"],
  ["Mutual Exclusion", "Only 1 process inside Critical Section at a time"],
  ["Progress", "No unnecessary postponement when CS is free"],
  ["Bounded Waiting", "Upper limit on waiting turns — no infinite waiting"],
  ["Peterson's Algorithm", "Software (2 processes): flag[2] + turn"],
  ["Test-and-Set", "Atomic hardware instruction: read & set lock=true"],
  ["Mutex", "Lock with ownership: acquire() + release()"],
  ["Semaphore", "Integer with atomic wait()/P() + signal()/V()"],
  ["Binary Semaphore", "Values 0 or 1 (mutual exclusion)"],
  ["Counting Semaphore", "Values 0 to N (resource pool e.g., 5 printers)"],
  ["Shared Memory", "Common RAM region — fast, needs user sync"],
  ["Message Passing", "send() + receive() via OS — isolated, slower"],
  ["Producer–Consumer", "Shared N-slot buffer: mutex=1, empty=N, full=0"],
  ["Dining Philosophers", "5 philosophers/forks — illustrates Deadlock"],
  ["Sleeping Barber", "1 barber, N chairs: customers=0, barber=0, mutex=1"]
];
