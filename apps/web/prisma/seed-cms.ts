import { PrismaClient } from "@prisma/client"

const prisma = new PrismaClient()

async function main() {
  console.log('Seeding CMS pages...')

  const pages = [
    {
      slug: 'about/our-process',
      title: 'Our Process',
      content: `
        <h2>Our Sustainable Jute Process</h2>
        <p>At Nirbaan Jute, we believe in creating beautiful, sustainable products while supporting local artisans and communities. Our process is designed to be environmentally friendly and socially responsible.</p>
        
        <h3>1. Sourcing</h3>
        <p>We work directly with local jute farmers and suppliers to ensure the highest quality raw materials. Our jute is sourced from sustainable farms that follow eco-friendly practices.</p>
        
        <h3>2. Artisan Partnership</h3>
        <p>We partner with skilled local artisans who have been working with jute for generations. These partnerships provide fair wages and support traditional craftsmanship.</p>
        
        <h3>3. Design & Development</h3>
        <p>Our design team works closely with artisans to create modern, functional products that maintain the traditional beauty of jute craftsmanship.</p>
        
        <h3>4. Quality Control</h3>
        <p>Every product undergoes rigorous quality control to ensure it meets our high standards for durability and aesthetics.</p>
        
        <h3>5. Sustainable Packaging</h3>
        <p>We use eco-friendly packaging materials and minimize waste throughout our supply chain.</p>
      `,
      metaTitle: 'Our Process - Nirbaan Jute',
      metaDescription: 'Learn about our sustainable jute production process, from sourcing to packaging. Supporting local artisans and communities.',
      published: true,
      seo: {
        title: 'Our Sustainable Jute Process | Nirbaan Jute',
        description: 'Discover how Nirbaan Jute creates beautiful, sustainable jute products while supporting local artisans and communities through our eco-friendly process.',
        noindex: false
      }
    },
    {
      slug: 'privacy-policy',
      title: 'Privacy Policy',
      content: `
        <h2>Privacy Policy</h2>
        <p><strong>Last updated:</strong> ${new Date().toLocaleDateString()}</p>
        
        <h3>Information We Collect</h3>
        <p>We collect information you provide directly to us, such as when you create an account, make a purchase, or contact us for support.</p>
        
        <h3>How We Use Your Information</h3>
        <p>We use the information we collect to provide, maintain, and improve our services, process transactions, and communicate with you.</p>
        
        <h3>Information Sharing</h3>
        <p>We do not sell, trade, or otherwise transfer your personal information to third parties without your consent, except as described in this policy.</p>
        
        <h3>Data Security</h3>
        <p>We implement appropriate security measures to protect your personal information against unauthorized access, alteration, disclosure, or destruction.</p>
        
        <h3>Contact Us</h3>
        <p>If you have any questions about this Privacy Policy, please contact us at privacy@nirbaanjute.com</p>
      `,
      metaTitle: 'Privacy Policy - Nirbaan Jute',
      metaDescription: 'Read our privacy policy to understand how we collect, use, and protect your personal information.',
      published: true,
      seo: {
        title: 'Privacy Policy | Nirbaan Jute',
        description: 'Learn about how Nirbaan Jute collects, uses, and protects your personal information. Read our comprehensive privacy policy.',
        noindex: false
      }
    },
    {
      slug: 'terms-of-service',
      title: 'Terms of Service',
      content: `
        <h2>Terms of Service</h2>
        <p><strong>Last updated:</strong> ${new Date().toLocaleDateString()}</p>
        
        <h3>Acceptance of Terms</h3>
        <p>By accessing and using this website, you accept and agree to be bound by the terms and provision of this agreement.</p>
        
        <h3>Use License</h3>
        <p>Permission is granted to temporarily download one copy of the materials on Nirbaan Jute's website for personal, non-commercial transitory viewing only.</p>
        
        <h3>Disclaimer</h3>
        <p>The materials on Nirbaan Jute's website are provided on an 'as is' basis. Nirbaan Jute makes no warranties, expressed or implied, and hereby disclaims and negates all other warranties.</p>
        
        <h3>Limitations</h3>
        <p>In no event shall Nirbaan Jute or its suppliers be liable for any damages arising out of the use or inability to use the materials on Nirbaan Jute's website.</p>
        
        <h3>Governing Law</h3>
        <p>These terms and conditions are governed by and construed in accordance with the laws of Bangladesh.</p>
      `,
      metaTitle: 'Terms of Service - Nirbaan Jute',
      metaDescription: 'Read our terms of service to understand the rules and regulations for using our website and services.',
      published: true,
      seo: {
        title: 'Terms of Service | Nirbaan Jute',
        description: 'Read the terms and conditions for using Nirbaan Jute\'s website and services. Understand your rights and responsibilities.',
        noindex: false
      }
    },
    {
      slug: 'contact',
      title: 'Contact Us',
      content: `
        <h2>Get in Touch</h2>
        <p>We'd love to hear from you! Whether you have questions about our products, need support, or want to collaborate, we're here to help.</p>
        
        <div class="grid grid-cols-1 md:grid-cols-2 gap-8 mt-8">
          <div>
            <h3>Contact Information</h3>
            <div class="space-y-4">
              <div>
                <strong>Email:</strong><br>
                <a href="mailto:info@nirbaanjute.com">info@nirbaanjute.com</a>
              </div>
              <div>
                <strong>Phone:</strong><br>
                +880 1234 567890
              </div>
              <div>
                <strong>Address:</strong><br>
                Dhaka, Bangladesh
              </div>
            </div>
          </div>
          
          <div>
            <h3>Business Hours</h3>
            <div class="space-y-2">
              <div>Monday - Friday: 9:00 AM - 6:00 PM</div>
              <div>Saturday: 10:00 AM - 4:00 PM</div>
              <div>Sunday: Closed</div>
            </div>
          </div>
        </div>
        
        <h3>Send us a Message</h3>
        <p>For general inquiries, product questions, or support, please email us at <a href="mailto:info@nirbaanjute.com">info@nirbaanjute.com</a></p>
      `,
      metaTitle: 'Contact Us - Nirbaan Jute',
      metaDescription: 'Get in touch with Nirbaan Jute. Contact us for product inquiries, support, or collaboration opportunities.',
      published: true,
      seo: {
        title: 'Contact Us | Nirbaan Jute',
        description: 'Contact Nirbaan Jute for product inquiries, support, or collaboration. We\'re here to help with all your jute product needs.',
        noindex: false
      }
    }
  ]

  for (const pageData of pages) {
    const { seo, ...pageInfo } = pageData
    
    const page = await prisma.page.upsert({
      where: { slug: pageData.slug },
      create: {
        ...pageInfo,
        seo: seo ? {
          create: seo
        } : undefined
      },
      update: {
        ...pageInfo
      }
    })

    if (seo && page.seo) {
      await prisma.seoMeta.upsert({
        where: { pageId: page.id },
        create: {
          pageId: page.id,
          ...seo
        },
        update: seo
      })
    }

    console.log(`Created/updated page: ${page.title}`)
  }

  console.log('CMS pages seeded successfully!')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
