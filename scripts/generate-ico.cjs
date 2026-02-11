/**
 * 使用 sharp 从 icon.png 生成标准 ICO 文件
 * ICO 文件格式: ICONDIR header + ICONDIRENTRY[] + PNG data[]
 */
const sharp = require('sharp')
const fs = require('fs')
const path = require('path')

const sizes = [16, 24, 32, 48, 64, 128, 256]
const srcPng = path.join(__dirname, '..', 'resources', 'icon.png')
const outIco = path.join(__dirname, '..', 'resources', 'icon.ico')

async function main() {
  // 生成各尺寸 PNG buffer
  const pngBuffers = []
  for (const size of sizes) {
    const buf = await sharp(srcPng)
      .resize(size, size, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
      .png()
      .toBuffer()
    pngBuffers.push({ size, buf })
  }

  // ICO 文件结构
  const headerSize = 6
  const entrySize = 16
  const numImages = pngBuffers.length
  let dataOffset = headerSize + entrySize * numImages

  // ICONDIR header (6 bytes)
  const header = Buffer.alloc(headerSize)
  header.writeUInt16LE(0, 0) // reserved
  header.writeUInt16LE(1, 2) // type: 1 = ICO
  header.writeUInt16LE(numImages, 4) // count

  // ICONDIRENTRY[] + PNG data
  const entries = Buffer.alloc(entrySize * numImages)
  const dataChunks = []

  for (let i = 0; i < numImages; i++) {
    const { size, buf } = pngBuffers[i]
    const offset = i * entrySize

    entries.writeUInt8(size >= 256 ? 0 : size, offset + 0) // width (0 = 256)
    entries.writeUInt8(size >= 256 ? 0 : size, offset + 1) // height
    entries.writeUInt8(0, offset + 2) // color palette
    entries.writeUInt8(0, offset + 3) // reserved
    entries.writeUInt16LE(1, offset + 4) // color planes
    entries.writeUInt16LE(32, offset + 6) // bits per pixel
    entries.writeUInt32LE(buf.length, offset + 8) // data size
    entries.writeUInt32LE(dataOffset, offset + 12) // data offset

    dataChunks.push(buf)
    dataOffset += buf.length
  }

  const ico = Buffer.concat([header, entries, ...dataChunks])
  fs.writeFileSync(outIco, ico)
  console.log(`✅ icon.ico generated (${numImages} sizes: ${sizes.join(', ')})`)
}

main().catch((e) => {
  console.error('❌', e)
  process.exit(1)
})
