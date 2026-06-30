'use client'

import { useEffect, useState } from 'react'
import { Category } from '@/lib/types'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetFooter } from '@/components/ui/sheet'
import { useAppStore } from '@/lib/store'
import { Tags, Plus, Pencil, Trash2 } from 'lucide-react'

export function CategoriesView() {
  const pushToast = useAppStore((s) => s.pushToast)
  const [categories, setCategories] = useState<(Category & { _count?: { products: number } })[]>([])
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [isCreating, setIsCreating] = useState(false)
  const [editForm, setEditForm] = useState<{ name: string; slug: string; iconUrl: string; color: string }>({
    name: '', slug: '', iconUrl: '🛒', color: '#7E7047',
  })

  const loadCategories = () => {
    fetch('/api/categories')
      .then(r => r.json())
      .then(data => setCategories(data.categories ?? []))
      .catch(console.error)
  }

  useEffect(() => {
    loadCategories()
  }, [])

  const handleSave = async () => {
    try {
      const slug = editForm.slug || editForm.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
      if (selectedId) {
        // Update
        const res = await fetch(`/api/categories/${selectedId}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...editForm, slug }),
        })
        if (!res.ok) throw new Error('Erreur')
        pushToast('Catégorie mise à jour', 'success')
      } else {
        // Create
        const res = await fetch('/api/categories', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...editForm, slug }),
        })
        if (!res.ok) throw new Error('Erreur')
        pushToast('Catégorie créée', 'success')
      }
      setSelectedId(null)
      setIsCreating(false)
      loadCategories()
    } catch {
      pushToast('Erreur lors de la sauvegarde', 'error')
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Supprimer cette catégorie ?')) return
    try {
      await fetch(`/api/categories/${id}`, { method: 'DELETE' })
      pushToast('Catégorie supprimée', 'success')
      loadCategories()
    } catch {
      pushToast('Erreur', 'error')
    }
  }

  const selectedCategory = categories.find(c => c.id === selectedId)

  const openCreate = () => {
    setEditForm({ name: '', slug: '', iconUrl: '🛒', color: '#7E7047' })
    setIsCreating(true)
  }

  const openEdit = (cat: Category) => {
    setEditForm({
      name: cat.name,
      slug: cat.slug,
      iconUrl: cat.iconUrl ?? '🛒',
      color: cat.color ?? '#7E7047',
    })
    setSelectedId(cat.id)
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {categories.length} catégories produits
        </p>
        <Button onClick={openCreate}>
          <Plus className="w-4 h-4 mr-1" /> Nouvelle catégorie
        </Button>
      </div>

      {/* Liste catégories */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {categories.map(cat => (
          <Card key={cat.id} className="p-4 hover:shadow-md transition-shadow">
            <div className="flex items-start gap-3">
              <div
                className="w-12 h-12 rounded-lg flex items-center justify-center text-2xl shrink-0"
                style={{ backgroundColor: (cat.color ?? '#7E7047') + '20' }}
              >
                {cat.iconUrl ?? '🛒'}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold">{cat.name}</p>
                <p className="text-[10px] text-muted-foreground font-mono">{cat.slug}</p>
                <Badge variant="secondary" className="text-[10px] mt-1">
                  {cat._count?.products ?? 0} produit(s)
                </Badge>
              </div>
              <div className="flex flex-col gap-1">
                <Button
                  size="icon"
                  variant="ghost"
                  className="h-7 w-7"
                  onClick={() => openEdit(cat)}
                >
                  <Pencil className="w-3 h-3" />
                </Button>
                <Button
                  size="icon"
                  variant="ghost"
                  className="h-7 w-7 text-destructive"
                  onClick={() => handleDelete(cat.id)}
                >
                  <Trash2 className="w-3 h-3" />
                </Button>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {categories.length === 0 && (
        <Card className="p-8 text-center text-muted-foreground">
          <Tags className="w-12 h-12 mx-auto mb-3 opacity-40" />
          <p className="text-sm">Aucune catégorie</p>
        </Card>
      )}

      {/* Modal édition/création */}
      <Sheet
        open={!!selectedId || isCreating}
        onOpenChange={(open) => {
          if (!open) {
            setSelectedId(null)
            setIsCreating(false)
          }
        }}
      >
        <SheetContent className="w-full sm:max-w-md">
          <SheetHeader>
            <SheetTitle>
              {selectedId ? 'Modifier la catégorie' : 'Nouvelle catégorie'}
            </SheetTitle>
          </SheetHeader>

          <div className="p-4 space-y-4">
            <div>
              <Label htmlFor="cat-icon">Icône (emoji)</Label>
              <Input
                id="cat-icon"
                value={editForm.iconUrl}
                onChange={(e) => setEditForm({ ...editForm, iconUrl: e.target.value })}
                placeholder="🛒"
                maxLength={2}
              />
              <p className="text-[10px] text-muted-foreground mt-1">
                Utilisez un emoji (1 caractère)
              </p>
            </div>

            <div>
              <Label htmlFor="cat-name">Nom</Label>
              <Input
                id="cat-name"
                value={editForm.name}
                onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                placeholder="Ex : Tubercules"
              />
            </div>

            <div>
              <Label htmlFor="cat-slug">Slug (optionnel)</Label>
              <Input
                id="cat-slug"
                value={editForm.slug}
                onChange={(e) => setEditForm({ ...editForm, slug: e.target.value })}
                placeholder="auto-généré depuis le nom"
              />
            </div>

            <div>
              <Label htmlFor="cat-color">Couleur</Label>
              <div className="flex items-center gap-2">
                <Input
                  id="cat-color"
                  type="color"
                  value={editForm.color}
                  onChange={(e) => setEditForm({ ...editForm, color: e.target.value })}
                  className="w-16 h-10 p-1"
                />
                <Input
                  value={editForm.color}
                  onChange={(e) => setEditForm({ ...editForm, color: e.target.value })}
                  className="flex-1 font-mono"
                />
              </div>
            </div>

            {/* Aperçu */}
            <Card className="p-3">
              <p className="text-xs font-semibold mb-2">Aperçu</p>
              <div className="flex items-center gap-3">
                <div
                  className="w-12 h-12 rounded-lg flex items-center justify-center text-2xl"
                  style={{ backgroundColor: editForm.color + '20' }}
                >
                  {editForm.iconUrl}
                </div>
                <div>
                  <p className="text-sm font-bold">{editForm.name || 'Nom catégorie'}</p>
                  <p className="text-[10px] text-muted-foreground font-mono">
                    {editForm.slug || 'slug-auto'}
                  </p>
                </div>
              </div>
            </Card>
          </div>

          <SheetFooter className="p-4 border-t border-border">
            <Button
              variant="outline"
              onClick={() => {
                setSelectedId(null)
                setIsCreating(false)
              }}
            >
              Annuler
            </Button>
            <Button onClick={handleSave} disabled={!editForm.name}>
              {selectedId ? 'Enregistrer' : 'Créer'}
            </Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </div>
  )
}
