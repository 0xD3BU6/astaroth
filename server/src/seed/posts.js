/**
 * Seed content: a developer's notebook. Original prose — replace freely with
 * your own posts, or add them through POST /api/posts with the x-admin-key header.
 */
export const posts = [
  {
    title: 'Why I moved to Postgres',
    slug: 'moving-to-postgres',
    excerpt: 'Relational was the right answer all along',
    abstract:
      'A short account of migrating a side project off a document store and onto Postgres, and the three features that made it worth the afternoon.',
    thumbnail: '/thumbnails/vigilante.svg',
    tags: ['postgres', 'databases', 'migration'],
    category: 'post',
    pinned: true,
    date: '2025-02-11T00:00:00Z',
    views: 4820,
    content: `## The itch

The project started on a document store because it was the fastest thing to stand up.
That was the right call for week one and the wrong call by month three, once every
read had turned into "fetch this, then fetch the things it points at, then stitch them
together in JavaScript."

That stitching is a join. I was writing joins by hand, badly, in the application layer.

## Three things that sold me

**Real joins.** The obvious one. Half of my data-access code disappeared the moment the
database could do the work itself.

**Constraints.** A \`NOT NULL\` or a foreign key is a bug that can never happen again.
Moving invariants out of application code and into the schema means they hold even when
some future script writes to the table directly.

**Arrays and full-text search.** I expected to need a separate search service. I didn't:
\`to_tsvector\` plus a GIN index covers everything this site needs, and a \`text[]\`
column with array containment handles tags without a join table.

\`\`\`sql
SELECT title, ts_rank(document, query) AS rank
FROM posts, websearch_to_tsquery('english', 'postgres migration') query
WHERE document @@ query
ORDER BY rank DESC
LIMIT 10;
\`\`\`

## What it cost

An afternoon of schema design and about two hours of migration script. The schema design
was the valuable part — it forced me to answer questions I had been avoiding by letting
every document have whatever shape it liked.

## Would I do it again

Immediately. The rule I've settled on: reach for a document store when the shape genuinely
varies per record, and reach for Postgres every other time. "I don't know the shape yet"
is not the same as "the shape varies" — it usually just means the design isn't finished.`,
  },
  {
    title: 'Reading someone else’s code',
    slug: 'reading-code',
    excerpt: 'The skill nobody teaches',
    abstract:
      'We train endlessly on writing code and almost never on reading it, even though reading is most of the job.',
    thumbnail: '/thumbnails/reading-code.svg',
    tags: ['craft', 'career'],
    category: 'post',
    date: '2025-04-02T00:00:00Z',
    views: 3610,
    content: `## The imbalance

Every tutorial teaches you to write code. Almost none teach you to read it. Yet on any
established codebase you will read for hours before you write a line, and the quality of
that reading sets a ceiling on everything that follows.

## How I read an unfamiliar codebase

**Start at the edges.** Find the entry points — the HTTP routes, the CLI commands, the
cron jobs. Anything that the outside world can trigger. The middle of a system only makes
sense once you know what calls into it.

**Follow one request all the way down.** Pick a single realistic operation and trace it
end to end, resisting every urge to detour. One complete path teaches you more than ten
partial ones.

**Read the tests as documentation.** Tests state what the authors believed the code
should do. When they contradict the implementation, you have found either a bug or a
stale test, and both are worth knowing about on day one.

**Write down what each piece does, in your own words.** If you can't summarise a function
in a sentence, you don't understand it yet. This is the step everyone skips and the one
that actually compounds.

## The mindset

Assume the code is the way it is for a reason you can't see yet. Sometimes that reason is
a deadline in 2019 — but often it's a constraint you haven't discovered. Reading with the
assumption of intent will teach you more than reading with the assumption of incompetence.`,
  },
  {
    title: 'Small tools, sharp edges',
    slug: 'small-tools',
    excerpt: 'In praise of programs that do one thing',
    abstract:
      'A case for building tiny, composable command-line tools instead of another dashboard.',
    thumbnail: '/thumbnails/tooling.svg',
    tags: ['tooling', 'shell', 'craft'],
    category: 'post',
    date: '2025-06-19T00:00:00Z',
    views: 2110,
    content: `## The dashboard reflex

When a team needs visibility into something, the reflex is to build a dashboard: a web
app, a deploy target, an auth story, a maintenance burden. Often what was actually needed
was a script that prints a table.

## What makes a tool worth keeping

- **It does one thing.** A tool with a single job can be understood completely, and a tool you understand completely is one you'll actually trust at 3am.
- **It reads stdin and writes stdout.** That's the whole contract that lets it compose with everything else you own.
- **It exits non-zero when it fails.** Silent failure is worse than no tool.
- **It has no config file.** Flags and environment variables until proven otherwise; a config file is a small database you now have to version.

## The compounding effect

Ten small tools compose into far more than ten workflows, because each one can feed any
other. One large tool composes into exactly one workflow — the one its author imagined.

\`\`\`bash
list-deploys --since 7d | filter-failed | summarise-by service
\`\`\`

Nobody designed that pipeline. It fell out of three tools that each minded their own
business.

## The catch

Small tools need discoverability, or they become folklore that leaves with whoever wrote
them. A single \`README\` listing every tool and one example each is usually enough — and
it is the part everyone forgets.`,
  },
  {
    title: 'A tour of the type system',
    slug: 'type-system-tour',
    excerpt: 'Types as design tools, not paperwork',
    abstract:
      'Types get treated as a tax on writing code. Used well, they are the cheapest design feedback available.',
    thumbnail: '/thumbnails/types.svg',
    tags: ['types', 'craft', 'languages'],
    category: 'post',
    date: '2025-08-07T00:00:00Z',
    views: 1580,
    content: `## Types as feedback

The common complaint about static types is that they slow you down. That's true in the
same way a spellchecker slows down writing: the friction is the point, and it arrives
earlier than the alternative.

## Make illegal states unrepresentable

The single highest-leverage idea in typed design. If your model allows a state that
should never exist, you will eventually have to handle it — in a branch, in a test, in
an incident.

\`\`\`ts
// allows: loading AND an error AND data, all at once
type Bad = { loading: boolean; error?: string; data?: Post }

// only one of these can be true at a time
type Good =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; data: Post }
\`\`\`

Every impossible combination you delete from the type is a branch you never write and a
bug you never ship.

## Types at the boundary

Inside your own code, types are a convenience. At the boundary — HTTP handlers, config
parsing, anything crossing a network — they're load-bearing. Parse and validate once, at
the edge, into a shape the rest of the system can trust unconditionally.

## When to stop

There's a point where additional type machinery costs more than the bugs it prevents.
The signal is when you're solving puzzles about the type system rather than about your
domain. When that happens, drop back to the simpler type and write the test.`,
  },
  {
    title: 'devlog — this site',
    slug: 'project-devlog',
    excerpt: 'A blog built on Postgres, Express and React',
    abstract:
      'How this site is put together: server-rendered data, a hand-rolled knowledge map, and no build-time content.',
    thumbnail: '/thumbnails/devlog.svg',
    tags: ['react', 'postgres', 'project'],
    category: 'project',
    date: '2025-09-15T00:00:00Z',
    views: 5230,
    project: {
      repo: 'https://github.com/',
      stack: 'React · Express · Prisma · Postgres',
      status: 'live',
      shipped: '2025-09-15T00:00:00Z',
    },
    content: `## The brief

I wanted a blog where the content lives in a database rather than in the build output, so
that view counts, search, and stats could be real rather than approximated at deploy time.

## Shape

The front end is React with Vite and plain CSS — no component library, because the design
is specific enough that a library would have been fought more than used. The API is
Express with Prisma over Postgres.

Posts are markdown in a text column, rendered client-side and sanitised before insertion.
Headings are extracted server-side into a table of contents so the client doesn't have to
parse the document twice.

## The bit I enjoyed most

The tag graph. Rather than pull in a visualisation library for one page, it's a few dozen
lines of force simulation — repulsion between every pair of nodes, springs along the
edges that connect co-occurring tags, and a gentle pull toward the centre — rendered as
plain SVG.

It runs a fixed number of iterations at render time and stops. No animation loop, no
dependency, deterministic output.

## What I'd change

The search snippets are assembled with string slicing. Postgres has \`ts_headline\` for
exactly this, and moving that work into the query would delete a helper function and
produce better excerpts.`,
  },
  {
    title: 'pgpeek — a query plan viewer',
    slug: 'project-pgpeek',
    excerpt: 'Making EXPLAIN output readable',
    abstract:
      'A small terminal tool that turns Postgres EXPLAIN output into something you can actually scan.',
    thumbnail: '/thumbnails/pgpeek.svg',
    tags: ['postgres', 'tooling', 'project'],
    category: 'project',
    date: '2025-11-03T00:00:00Z',
    views: 3940,
    project: {
      repo: 'https://github.com/',
      stack: 'Node · Postgres',
      status: 'maintained',
      shipped: '2025-11-03T00:00:00Z',
    },
    content: `## The problem

\`EXPLAIN ANALYZE\` gives you everything you need to fix a slow query and presents it in
the least scannable format imaginable. The information density is fine; the visual
hierarchy is nonexistent.

## What it does

\`pgpeek\` takes the JSON form of a plan and prints a tree where the expensive nodes are
impossible to miss:

- each node's share of total runtime as a bar
- estimated vs actual row counts side by side, highlighted when they diverge badly
- sequential scans on large tables flagged in colour

That row-count divergence is the single most useful signal in a plan, and it's the one
the default output buries.

## Lessons

**Parse the JSON, not the text.** The text format is for humans and changes between
versions; \`EXPLAIN (FORMAT JSON)\` is stable and structured.

**Colour is a hierarchy, not decoration.** Three levels — normal, warn, alarm — was
enough. My first version used seven and was harder to read than the raw output.

**Terminal width is a real constraint.** Deeply nested plans need either horizontal
scrolling or elision, and elision with a clear marker beats scrolling every time.`,
  },
  {
    title: 'Sanctum',
    slug: 'ctf-sanctum',
    excerpt: 'A patient enumeration exercise',
    abstract:
      'A retired box that rewards reading service output carefully instead of reaching for tooling first.',
    thumbnail: '/thumbnails/default.svg',
    tags: ['ctf', 'linux', 'enumeration'],
    category: 'ctf',
    date: '2025-10-04T00:00:00Z',
    views: 2410,
    ctf: {
      platform: 'Hack The Box',
      difficulty: 'medium',
      os: 'linux',
      pwned: '2025-10-04T00:00:00Z',
    },
    content: `## Approach

Every box starts the same way: enumerate broadly, then narrow. A full port sweep followed
by service-version detection gives you the map; everything after that is reading the map
carefully.

## Foothold

The way in came from a service that disclosed more about its own configuration than it
should have. Information disclosure is rarely harmless on its own — it's the thread you
pull to unravel everything else.

## Escalation

Root came down to a misconfiguration that a routine audit would have flagged immediately.
Writing each step down as I went made the final chain obvious in hindsight.

## Takeaways

- Enumerate until it's boring, then enumerate a little more.
- The notes *are* the writeup — write them as you go, not afterwards.
- If you're stuck, you almost always missed something in the first ten minutes.`,
  },
  {
    title: 'Ledger',
    slug: 'ctf-ledger',
    excerpt: 'Reading the source before touching anything',
    abstract:
      'A Windows box where the whole path was visible in the application source, if you were willing to read it.',
    thumbnail: '/thumbnails/default.svg',
    tags: ['ctf', 'windows', 'reversing'],
    category: 'ctf',
    date: '2025-12-18T00:00:00Z',
    views: 1890,
    ctf: {
      platform: 'Hack The Box',
      difficulty: 'hard',
      os: 'windows',
      pwned: '2025-12-18T00:00:00Z',
    },
    content: `## Approach

This one punished guessing. The intended route was legible in the application's own code,
so the fastest path was to slow down and read it properly before running anything.

## Notes

Static reading first: what does this application actually trust, and where does that trust
come from? Answer those two questions and most boxes collapse into a short list of
candidate paths.

## Escalation

Privilege escalation followed from a service configuration that granted more than it
needed — the recurring theme of nearly every Windows box worth solving.

## Takeaways

- Read the source before you touch the target.
- Least privilege is the whole lesson, restated once per machine.`,
  },
];
