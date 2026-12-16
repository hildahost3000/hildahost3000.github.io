import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"
import style from "./styles/pageNav.scss"
import { resolveRelative, simplifySlug } from "../util/path"
import { classNames } from "../util/lang"
import { QuartzPluginData } from "../plugins/vfile"

interface PageNavOptions {
  /** Page whose links, from top to bottom, set the reading order */
  indexPage: string
}

const defaultOptions: PageNavOptions = {
  indexPage: "handbook",
}

export default ((opts?: Partial<PageNavOptions>) => {
  const options: PageNavOptions = { ...defaultOptions, ...opts }

  const PageNav: QuartzComponent = ({ fileData, allFiles, displayClass }: QuartzComponentProps) => {
    const index = allFiles.find((file) => file.slug === options.indexPage)
    // links to pages that don't exist yet are skipped
    const pages = (index?.links ?? [])
      .map((link) => allFiles.find((file) => simplifySlug(file.slug!) === link))
      .filter((page) => page !== undefined) as QuartzPluginData[]
    const current = pages.findIndex((page) => page.slug === fileData.slug)
    if (current === -1) return null

    const link = (page: QuartzPluginData | undefined, rel: "prev" | "next") =>
      page && (
        <a href={resolveRelative(fileData.slug!, page.slug!)} rel={rel} class={rel}>
          <span class="page-nav-label">{rel === "prev" ? "← Previous" : "Next →"}</span>
          <span class="page-nav-title">{page.frontmatter?.title}</span>
        </a>
      )

    return (
      <nav class={classNames(displayClass, "page-nav")} aria-label="Previous and next page">
        {link(pages[current - 1], "prev")}
        {link(pages[current + 1], "next")}
      </nav>
    )
  }

  PageNav.css = style

  return PageNav
}) satisfies QuartzComponentConstructor
