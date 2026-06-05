class CreateTimeLogs < ActiveRecord::Migration[8.1]
  def change
    create_table :time_logs do |t|
      t.decimal :hours, precision: 6, scale: 2, null: false
      t.text :note
      t.references :issue, null: false, foreign_key: true
      t.references :user, null: false, foreign_key: true

      t.timestamps
    end
  end
end
