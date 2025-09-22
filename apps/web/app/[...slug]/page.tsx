import { notFound } from 'next/navigation'
import { prisma } from '@/lib/db'
import ProductPage from '@/app/product/[slug]/page'
import CategoryPage from '@/app/[category]/page'

interface DynamicPageProps {
  params: Promise<{ slug: string[] }>
}

export default async function DynamicPage({ params }: DynamicPageProps) {
  const { slug: slugArray } = await params
  const slug = slugArray.join('/')
  
  // Check if it's a product page
  if (slug.startsWith('product/')) {
    const productSlug = slug.replace('product/', '')
    return <ProductPage params={{ slug: productSlug }} />
  }
  
  // Check if it's a category page
  const category = await prisma.category.findUnique({ 
    where: { slug },
    include: {
      children: true,
      _count: {
        select: { products: { where: { status: 'ACTIVE' } } }
      }
    }
  })
  
  if (category) {
    return <CategoryPage params={{ category: slug }} />
  }
  
  // Check if it's a CMS page
  const page = await prisma.page.findUnique({ 
    where: { slug, published: true },
    include: { seo: true }
  })
  
  if (page) {
    return <CMSPage page={page} />
  }
  
  // 404
  notFound()
}

function CMSPage({ page }: { page: any }) {
  return (
    <div className="container mx-auto px-4 py-8">
      <article className="max-w-4xl mx-auto">
        <header className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            {page.title}
          </h1>
          {page.metaDescription && (
            <p className="text-xl text-gray-600">
              {page.metaDescription}
            </p>
          )}
        </header>
        
        <div 
          className="prose prose-lg max-w-none"
          dangerouslySetInnerHTML={{ __html: page.content || '' }}
        />
      </article>
    </div>
  )
}
