import cvHtml from '../content/cv.md?html'
import './cv.css'

// Kept out of the route file so its stylesheet is only inlined into /cv.
export function CvArticle() {
  return (
    <article
      className="prose prose-neutral break-words prose-sm sm:prose-base dark:prose-invert"
      dangerouslySetInnerHTML={{ __html: cvHtml }}
    />
  )
}
