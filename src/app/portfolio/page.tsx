'use client'

import Link from 'next/link'
import { ArrowLeft, FolderOpen, Upload, Camera, FileText, Image } from 'lucide-react'
import { useState } from 'react'

export default function PortfolioPage() {
  const [selectedStudent, setSelectedStudent] = useState('Emma')
  
  const portfolioData = {
    Emma: {
      grade: "3rd Grade",
      totalItems: 45,
      recentUploads: 3,
      categories: [
        { name: "Math Work", count: 12, icon: "🧮", color: "from-blue-400 to-blue-500" },
        { name: "Reading Logs", count: 8, icon: "📚", color: "from-green-400 to-green-500" },
        { name: "Science Projects", count: 6, icon: "🔬", color: "from-purple-400 to-purple-500" },
        { name: "Art Creations", count: 15, icon: "🎨", color: "from-pink-400 to-pink-500" },
        { name: "Writing Samples", count: 4, icon: "✍️", color: "from-yellow-400 to-yellow-500" }
      ],
      recentItems: [
        {
          id: 1,
          title: "Watercolor Landscape",
          category: "Art Creations",
          date: "March 15, 2025",
          type: "image",
          description: "Beautiful watercolor painting of mountain landscape",
          thumbnail: "🎨"
        },
        {
          id: 2,
          title: "Addition Practice Sheet",
          category: "Math Work", 
          date: "March 14, 2025",
          type: "document",
          description: "Completed worksheet with 100% accuracy",
          thumbnail: "📄"
        },
        {
          id: 3,
          title: "Plant Growth Observations",
          category: "Science Projects",
          date: "March 12, 2025", 
          type: "document",
          description: "Weekly observations of bean plant growth",
          thumbnail: "🌱"
        }
      ]
    },
    Jake: {
      grade: "6th Grade", 
      totalItems: 52,
      recentUploads: 2,
      categories: [
        { name: "Math Work", count: 15, icon: "🧮", color: "from-blue-400 to-blue-500" },
        { name: "Language Arts", count: 10, icon: "📝", color: "from-green-400 to-green-500" },
        { name: "History Projects", count: 8, icon: "🏛️", color: "from-purple-400 to-purple-500" },
        { name: "Science Experiments", count: 12, icon: "⚗️", color: "from-pink-400 to-pink-500" },
        { name: "Creative Writing", count: 7, icon: "✍️", color: "from-yellow-400 to-yellow-500" }
      ],
      recentItems: [
        {
          id: 1,
          title: "Civil War Research Report",
          category: "History Projects",
          date: "March 13, 2025",
          type: "document", 
          description: "10-page research paper on Battle of Gettysburg",
          thumbnail: "📜"
        },
        {
          id: 2,
          title: "Chemistry Lab Results",
          category: "Science Experiments",
          date: "March 11, 2025",
          type: "document",
          description: "Results from acid-base reaction experiment",
          thumbnail: "⚗️"
        }
      ]
    }
  }

  const currentStudent = portfolioData[selectedStudent as keyof typeof portfolioData]

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-yellow-50">
      {/* Navigation */}
      <nav className="bg-white/90 backdrop-blur-sm shadow-lg border-b-4 border-yellow-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <Link href="/dashboard" className="flex items-center space-x-2 mr-8">
                <ArrowLeft className="w-6 h-6 text-gray-600" />
                <span className="text-gray-600 hover:text-purple-600">Back to Dashboard</span>
              </Link>
              <div className="flex items-center space-x-2">
                <FolderOpen className="w-8 h-8 text-orange-500" />
                <span className="text-2xl font-bold text-gray-800 fredoka">Student Portfolio</span>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <select 
                value={selectedStudent}
                onChange={(e) => setSelectedStudent(e.target.value)}
                className="bg-orange-100 px-3 py-1 rounded-full font-medium text-sm"
              >
                <option value="Emma">Emma (3rd Grade)</option>
                <option value="Jake">Jake (6th Grade)</option>
              </select>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-800 fredoka mb-4">
            {selectedStudent}'s Learning Portfolio 📁
          </h1>
          <p className="text-lg text-gray-600">
            {currentStudent.grade} • Documenting growth and achievements
          </p>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-2xl p-6 shadow-lg">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-gradient-to-r from-orange-400 to-red-500 rounded-full flex items-center justify-center">
                <FolderOpen className="w-6 h-6 text-white" />
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-800">{currentStudent.totalItems}</div>
                <div className="text-sm text-gray-600">Total Items</div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-lg">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-gradient-to-r from-green-400 to-emerald-500 rounded-full flex items-center justify-center">
                <Upload className="w-6 h-6 text-white" />
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-800">{currentStudent.recentUploads}</div>
                <div className="text-sm text-gray-600">This Week</div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-lg">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-gradient-to-r from-purple-400 to-pink-500 rounded-full flex items-center justify-center">
                <FileText className="w-6 h-6 text-white" />
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-800">{currentStudent.categories.length}</div>
                <div className="text-sm text-gray-600">Categories</div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-lg">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-gradient-to-r from-blue-400 to-blue-500 rounded-full flex items-center justify-center">
                <span className="text-white font-bold text-sm">TN</span>
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-800">Ready</div>
                <div className="text-sm text-gray-600">For Review</div>
              </div>
            </div>
          </div>
        </div>

        {/* Upload Section */}
        <div className="bg-white rounded-3xl p-6 shadow-xl mb-8">
          <h3 className="text-xl font-bold text-gray-800 fredoka mb-4">Add New Work Sample</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <button className="border-2 border-dashed border-purple-300 rounded-xl p-6 text-center hover:border-purple-500 hover:bg-purple-50 transition-all">
              <Upload className="w-8 h-8 text-purple-500 mx-auto mb-2" />
              <div className="font-bold text-gray-800">Upload File</div>
              <div className="text-sm text-gray-600">PDF, DOC, or images</div>
            </button>
            <button className="border-2 border-dashed border-blue-300 rounded-xl p-6 text-center hover:border-blue-500 hover:bg-blue-50 transition-all">
              <Camera className="w-8 h-8 text-blue-500 mx-auto mb-2" />
              <div className="font-bold text-gray-800">Take Photo</div>
              <div className="text-sm text-gray-600">Capture work directly</div>
            </button>
            <button className="border-2 border-dashed border-green-300 rounded-xl p-6 text-center hover:border-green-500 hover:bg-green-50 transition-all">
              <FileText className="w-8 h-8 text-green-500 mx-auto mb-2" />
              <div className="font-bold text-gray-800">Add Note</div>
              <div className="text-sm text-gray-600">Write reflection</div>
            </button>
          </div>
        </div>

        {/* Categories Grid */}
        <div className="mb-8">
          <h3 className="text-2xl font-bold text-gray-800 fredoka mb-4">Portfolio Categories</h3>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {currentStudent.categories.map((category, index) => (
              <div key={index} className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all cursor-pointer">
                <div className={`w-12 h-12 bg-gradient-to-r ${category.color} rounded-full flex items-center justify-center text-white text-xl mb-4 mx-auto`}>
                  {category.icon}
                </div>
                <div className="text-center">
                  <div className="font-bold text-gray-800">{category.name}</div>
                  <div className="text-2xl font-bold text-gray-800 mt-1">{category.count}</div>
                  <div className="text-sm text-gray-600">items</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Items */}
        <div className="bg-white rounded-3xl p-6 shadow-xl">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-2xl font-bold text-gray-800 fredoka">Recent Work Samples</h3>
            <button className="text-purple-600 hover:text-purple-800 font-semibold">View All</button>
          </div>
          
          <div className="space-y-4">
            {currentStudent.recentItems.map((item) => (
              <div key={item.id} className="flex items-center space-x-4 p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-all cursor-pointer">
                <div className="w-16 h-16 bg-gradient-to-r from-purple-400 to-pink-500 rounded-xl flex items-center justify-center text-2xl">
                  {item.thumbnail}
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <h4 className="font-bold text-gray-800">{item.title}</h4>
                    <span className="text-xs text-gray-500">{item.date}</span>
                  </div>
                  <p className="text-sm text-gray-600 mb-1">{item.description}</p>
                  <span className="inline-block bg-purple-100 text-purple-800 px-2 py-1 rounded-lg text-xs font-medium">
                    {item.category}
                  </span>
                </div>
                <div className="flex items-center space-x-2">
                  <button className="p-2 bg-blue-100 text-blue-600 rounded-lg hover:bg-blue-200 transition-all">
                    <Image className="w-4 h-4" />
                  </button>
                  <button className="p-2 bg-green-100 text-green-600 rounded-lg hover:bg-green-200 transition-all">
                    <FileText className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Portfolio Actions */}
        <div className="mt-8 bg-gradient-to-r from-purple-50 to-pink-50 rounded-3xl p-6 border border-purple-200">
          <h3 className="text-xl font-bold text-gray-800 fredoka mb-4">Portfolio Management</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <button className="bg-white text-gray-800 rounded-xl p-4 text-center hover:shadow-lg transition-all border border-purple-200">
              <div className="text-2xl mb-2">📤</div>
              <div className="font-bold">Export Portfolio</div>
            </button>
            <button className="bg-white text-gray-800 rounded-xl p-4 text-center hover:shadow-lg transition-all border border-purple-200">
              <div className="text-2xl mb-2">📊</div>
              <div className="font-bold">Generate Report</div>
            </button>
            <button className="bg-white text-gray-800 rounded-xl p-4 text-center hover:shadow-lg transition-all border border-purple-200">
              <div className="text-2xl mb-2">🔗</div>
              <div className="font-bold">Share Link</div>
            </button>
            <button className="bg-white text-gray-800 rounded-xl p-4 text-center hover:shadow-lg transition-all border border-purple-200">
              <div className="text-2xl mb-2">🏷️</div>
              <div className="font-bold">Organize Tags</div>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}