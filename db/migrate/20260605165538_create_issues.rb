class CreateIssues < ActiveRecord::Migration[8.1]
  def change
    create_table :issues do |t|
      t.string :title, null: false
      t.text :description
      t.string :status, null: false, default: 'open'
      t.string :priority, null: false, default: 'medium'
      t.references :project, null: false, foreign_key: true
      t.references :assignee, foreign_key: { to_table: :users }

      t.timestamps
    end
  end
end
