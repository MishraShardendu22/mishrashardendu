<script lang="ts">
  import {
    Heart,
    Coffee,
    ArrowUpRight,
    Users,
    Rss,
    Folder,
    Award,
    Code,
    Cpu,
    BookOpen,
    Shield,
    Package,
    Play,
    Camera,
    Terminal,
    Archive,
    AtSign,
    Briefcase,
    GitBranch,
    Hash,
    House,
    Link,
    Newspaper,
    PenLine
  } from "@lucide/svelte";

  type FooterLink = { name: string; url: string; icon: typeof Folder; external?: boolean };
  type FooterColumn = { title: string; links: FooterLink[] };

  const SITE = "https://mishrashardendu22.dev";

  // Same columns and URLs as the portfolio footer (ms22 src/static/info/footer.ts).
  const FOOTER_COLUMNS: FooterColumn[] = [
    {
      title: "Explore",
      links: [
        { name: "Projects", url: `${SITE}/projects`, icon: Folder },
        { name: "Experience", url: `${SITE}/experiences`, icon: Briefcase },
        { name: "Certifications", url: `${SITE}/certificates`, icon: Award },
        { name: "Portfolio", url: SITE, icon: House },
        { name: "All links", url: `${SITE}/links`, icon: Link },
        { name: "RSS feed", url: `${SITE}/feed.xml`, icon: Rss },
      ],
    },
    {
      title: "Products",
      links: [
        { name: "Holdfast", url: "https://holdfast.mishrashardendu22.dev", icon: Shield, external: true },
        { name: "Holdfast Docs", url: "https://holdfast-docs.mishrashardendu22.dev", icon: BookOpen, external: true },
        { name: "Observatory UI", url: "https://holdfast-design.mishrashardendu22.dev", icon: Cpu, external: true },
        { name: "GitHub Backup v1", url: "https://github.mishrashardendu22.is-a.dev", icon: Archive, external: true },
        { name: "Frozen UI", url: "https://shardendu.is-a.dev", icon: Package, external: true },
      ],
    },
    {
      title: "Social",
      links: [
        { name: "Instagram", url: "https://www.instagram.com/shardendumishra22/", icon: Camera, external: true },
        { name: "X", url: "https://x.com/Shardendu_M", icon: AtSign, external: true },
        { name: "LinkedIn", url: "https://www.linkedin.com/in/mishrashardendu22/", icon: Users, external: true },
        { name: "YouTube", url: "https://www.youtube.com/@mishrashardendu22", icon: Play, external: true },
        { name: "Instagram (personal)", url: "https://www.instagram.com/mishrashardendu22/", icon: Camera, external: true },
      ],
    },
    {
      title: "Code & writing",
      links: [
        { name: "GitHub", url: "https://github.com/MishraShardendu22", icon: Code, external: true },
        { name: "GitHub (learning)", url: "https://github.com/ShardenduMishra22", icon: Code, external: true },
        { name: "GitLab", url: "https://gitlab.com/shardendumishra01", icon: GitBranch, external: true },
        { name: "LeetCode", url: "https://leetcode.com/u/MishraShardendu22/", icon: Terminal, external: true },
        { name: "Medium", url: "https://medium.com/@mishrashardendu22", icon: PenLine, external: true },
        { name: "DEV", url: "https://dev.to/mishrashardendu22", icon: Newspaper, external: true },
        { name: "Hashnode", url: "https://hashnode.com/@mishrashardendu22", icon: Hash, external: true },
      ],
    },
  ];

  function handleScrollToTop() {
    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  }
</script>

<footer class="w-full bg-[#0e0c0a] border-t border-[#2f2923] py-16 px-6 mt-16 relative overflow-hidden">
  <div class="max-w-7xl mx-auto relative z-10">
    <!-- Top section -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-16">
      <div class="space-y-8">
        <div>
          <div class="flex flex-wrap items-center gap-3 mb-4">
            <span class="text-3xl font-bold text-[#f3ebdd] font-heading">Shardendu Sankritya Mishra</span>
            <span class="text-xs px-2.5 py-0.5 rounded-full border border-[#d9a55b]/30 bg-[#d9a55b]/10 text-[#d9a55b] font-mono">
              Ecosystem
            </span>
          </div>
          <p class="text-[#b9ae9d] text-lg leading-relaxed max-w-xl">
            Curious engineer. I build things, break them, and write down what I learn.
          </p>
        </div>

        <div class="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-[#8e8374]">
          <span>Made with</span>
          <Heart class="w-4 h-4 text-red-500" />
          <span>and</span>
          <Coffee class="w-4 h-4 text-[#d9a55b]" />
          <span>by Shardendu Sankritya Mishra</span>
        </div>

        <div class="flex flex-wrap gap-3">
          <span class="px-4 py-2 bg-[#1e1a16] border border-[#2f2923] rounded-lg text-xs text-[#b9ae9d] font-semibold">
            Go
          </span>
          <span class="px-4 py-2 bg-[#d9a55b]/10 border border-[#d9a55b]/25 rounded-lg text-xs text-[#d9a55b] font-semibold">
            Svelte
          </span>
          <span class="px-4 py-2 bg-[#1e1a16] border border-[#2f2923] rounded-lg text-xs text-[#b9ae9d] font-semibold">
            Kubernetes
          </span>
          <span class="px-4 py-2 bg-[#1e1a16] border border-[#2f2923] rounded-lg text-xs text-[#b9ae9d] font-semibold">
            AI/ML
          </span>
        </div>

        <p class="text-xs text-[#8e8374]">
          &copy; 2026 Shardendu Sankritya Mishra. All rights reserved.
        </p>
      </div>

      <!-- Right column contact prompt / quote -->
      <div class="flex flex-col justify-center space-y-6 lg:pl-12">
        <div class="border border-[#2f2923] bg-[#161311]/50 p-8 rounded-2xl">
          <h3 class="text-xl font-bold text-[#f3ebdd] mb-2 font-heading">Keep in Touch</h3>
          <p class="text-sm text-[#b9ae9d] mb-6">
            If you want to chat about engineering, technology, or have questions about my work, feel free to reach out.
          </p>
          <a
            href="https://mishrashardendu22.dev/#contact"
            class="inline-flex items-center gap-2 px-5 py-2.5 bg-[#d9a55b] hover:bg-[#e6b56c] text-[#0e0c0a] text-sm font-semibold rounded-lg transition-colors duration-200"
          >
            <span>Send a Message</span>
            <ArrowUpRight class="w-4 h-4" />
          </a>
        </div>
      </div>
    </div>

    <!-- Link columns: Explore, Products, Social, Code & writing -->
    <nav
      aria-label="Footer"
      class="grid grid-cols-2 md:grid-cols-4 gap-x-8 gap-y-10 pt-12 border-t border-[#2f2923]"
    >
      {#each FOOTER_COLUMNS as column}
        <div class="min-w-0">
          <h4 class="text-sm font-semibold text-[#f3ebdd] mb-6 uppercase tracking-wider font-heading">{column.title}</h4>
          <ul class="space-y-4">
            {#each column.links as link}
              <li>
                <a
                  href={link.url}
                  target={link.external ? "_blank" : undefined}
                  rel={link.external ? "noopener noreferrer" : undefined}
                  class="flex items-center gap-2.5 text-sm text-[#b9ae9d] hover:text-[#d9a55b] transition-colors duration-200 group"
                >
                  <svelte:component this={link.icon} class="w-4 h-4 shrink-0 text-[#8e8374] group-hover:text-[#d9a55b] transition-colors" aria-hidden="true" />
                  <span>{link.name}</span>
                </a>
              </li>
            {/each}
          </ul>
        </div>
      {/each}
    </nav>

    <!-- Banner & Scroll To Top -->
    <div class="mt-16 pt-8 border-t border-[#2f2923] flex flex-col items-center gap-8">
      <div class="w-full flex justify-between items-center text-xs text-[#8e8374]">
        <span>&copy; 2026 Shardendu Sankritya Mishra</span>
        <button
          type="button"
          on:click={handleScrollToTop}
          class="flex items-center gap-1.5 hover:text-[#d9a55b] transition-colors duration-200"
        >
          <span>Back to Top</span>
          <span>&uarr;</span>
        </button>
      </div>
    </div>
  </div>
</footer>
