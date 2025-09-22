import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const page = await prisma.page.findUnique({
      where: { id: params.id },
      include: {
        seo: true
      }
    })

    if (!page) {
      return NextResponse.json({ error: 'Page not found' }, { status: 404 })
    }

    return NextResponse.json(page)
  } catch (error) {
    console.error('Error fetching page:', error)
    return NextResponse.json(
      { error: 'Failed to fetch page' },
      { status: 500 }
    )
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { title, slug, content, metaTitle, metaDescription, published, seo } = await request.json()

    // Check if slug already exists (excluding current page)
    if (slug) {
      const existingPage = await prisma.page.findFirst({
        where: { 
          slug,
          id: { not: params.id }
        }
      })

      if (existingPage) {
        return NextResponse.json(
          { error: 'A page with this slug already exists' },
          { status: 400 }
        )
      }
    }

    const updateData: any = {}
    if (title !== undefined) updateData.title = title
    if (slug !== undefined) updateData.slug = slug
    if (content !== undefined) updateData.content = content
    if (metaTitle !== undefined) updateData.metaTitle = metaTitle
    if (metaDescription !== undefined) updateData.metaDescription = metaDescription
    if (published !== undefined) updateData.published = published

    const page = await prisma.page.update({
      where: { id: params.id },
      data: updateData,
      include: {
        seo: true
      }
    })

    // Update SEO data if provided
    if (seo) {
      await prisma.seoMeta.upsert({
        where: { pageId: params.id },
        create: {
          pageId: params.id,
          title: seo.title,
          description: seo.description,
          ogImage: seo.ogImage,
          noindex: seo.noindex || false
        },
        update: {
          title: seo.title,
          description: seo.description,
          ogImage: seo.ogImage,
          noindex: seo.noindex || false
        }
      })
    }

    return NextResponse.json(page)
  } catch (error) {
    console.error('Error updating page:', error)
    return NextResponse.json(
      { error: 'Failed to update page' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await prisma.page.delete({
      where: { id: params.id }
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting page:', error)
    return NextResponse.json(
      { error: 'Failed to delete page' },
      { status: 500 }
    )
  }
}
